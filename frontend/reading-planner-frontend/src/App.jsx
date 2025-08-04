import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Heart, Circle, Star, Triangle, Zap, BookOpen, Plus, Filter, Edit, Trash2 } from 'lucide-react'
import './App.css'

const API_BASE_URL = 'http://localhost:5000/api'

const categoryIcons = {
  'Romance': Heart,
  'Drama': Circle,
  'Fantasia': Star,
  'Reflexão': Triangle,
  'Plot Twist': Zap
}

function App() {
  const [books, setBooks] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingBook, setEditingBook] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    cover: '',
    startDate: '',
    endDate: '',
    format: '',
    favoriteQuote: '',
    characters: '',
    category: '',
    status: 'em leitura',
    synopsis: '',
    opinion: '',
    rating: 0
  })

  useEffect(() => {
    fetchBooks()
  }, [])

  const fetchBooks = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/books`)
      const data = await response.json()
      setBooks(data)
    } catch (error) {
      console.error('Erro ao buscar livros:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      author: '',
      cover: '',
      startDate: '',
      endDate: '',
      format: '',
      favoriteQuote: '',
      characters: '',
      category: '',
      status: 'em leitura',
      synopsis: '',
      opinion: '',
      rating: 0
    })
    setEditingBook(null)
    setShowForm(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = editingBook 
        ? `${API_BASE_URL}/books/${editingBook.id}`
        : `${API_BASE_URL}/books`
      
      const method = editingBook ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })
      
      if (response.ok) {
        await fetchBooks()
        resetForm()
      }
    } catch (error) {
      console.error('Erro ao salvar livro:', error)
    }
  }

  const handleEdit = (book) => {
    setFormData({
      title: book.title || '',
      author: book.author || '',
      cover: book.cover || '',
      startDate: book.startDate || '',
      endDate: book.endDate || '',
      format: book.format || '',
      favoriteQuote: book.favoriteQuote || '',
      characters: book.characters || '',
      category: book.category || '',
      status: book.status || 'em leitura',
      synopsis: book.synopsis || '',
      opinion: book.opinion || '',
      rating: book.rating || 0
    })
    setEditingBook(book)
    setShowForm(true)
  }

  const handleDelete = async (bookId) => {
    if (window.confirm('Tem certeza que deseja excluir este livro?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/books/${bookId}`, {
          method: 'DELETE',
        })
        
        if (response.ok) {
          await fetchBooks()
        }
      } catch (error) {
        console.error('Erro ao excluir livro:', error)
      }
    }
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleRatingChange = (newRating) => {
    setFormData(prev => ({
      ...prev,
      rating: newRating
    }))
  }

  const toggleStatus = async (bookId, currentStatus) => {
    const newStatus = currentStatus === 'em leitura' ? 'finalizado' : 'em leitura'
    try {
      const response = await fetch(`${API_BASE_URL}/books/${bookId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      })
      
      if (response.ok) {
        await fetchBooks()
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error)
    }
  }

  const filteredBooks = selectedCategory === 'all' 
    ? books 
    : books.filter(book => book.category === selectedCategory)

  return (
    <div className="min-h-screen vintage-bg">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="vintage-title text-6xl mb-4">Planner de Leitura</h1>
          <p className="vintage-subtitle text-xl">Organize suas aventuras literárias</p>
        </header>

        {/* Controls */}
        <div className="flex flex-wrap gap-4 mb-8 justify-center">
          <Button 
            onClick={() => {
              resetForm()
              setShowForm(!showForm)
            }}
            className="vintage-button"
          >
            <Plus className="w-4 h-4 mr-2" />
            {editingBook ? 'Cancelar Edição' : 'Adicionar Livro'}
          </Button>
          
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48 vintage-select">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filtrar por categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              <SelectItem value="Romance">Romance</SelectItem>
              <SelectItem value="Drama">Drama</SelectItem>
              <SelectItem value="Fantasia">Fantasia</SelectItem>
              <SelectItem value="Reflexão">Reflexão</SelectItem>
              <SelectItem value="Plot Twist">Plot Twist</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Form */}
        {showForm && (
          <Card className="mb-8 vintage-card">
            <CardHeader>
              <CardTitle className="vintage-card-title">
                {editingBook ? 'Editar Livro' : 'Adicionar Novo Livro'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title" className="vintage-label">Título</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      className="vintage-input"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="author" className="vintage-label">Autor</Label>
                    <Input
                      id="author"
                      value={formData.author}
                      onChange={(e) => handleInputChange('author', e.target.value)}
                      className="vintage-input"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="cover" className="vintage-label">URL da Capa</Label>
                    <Input
                      id="cover"
                      value={formData.cover}
                      onChange={(e) => handleInputChange('cover', e.target.value)}
                      className="vintage-input"
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <Label htmlFor="format" className="vintage-label">Formato</Label>
                    <Select value={formData.format} onValueChange={(value) => handleInputChange('format', value)}>
                      <SelectTrigger className="vintage-select">
                        <SelectValue placeholder="Selecione o formato" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Físico">Físico</SelectItem>
                        <SelectItem value="Digital">Digital</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="startDate" className="vintage-label">Data de Início</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => handleInputChange('startDate', e.target.value)}
                      className="vintage-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate" className="vintage-label">Data de Término</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => handleInputChange('endDate', e.target.value)}
                      className="vintage-input"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="category" className="vintage-label">Categoria</Label>
                  <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                    <SelectTrigger className="vintage-select">
                      <SelectValue placeholder="Selecione a categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Romance">Romance</SelectItem>
                      <SelectItem value="Drama">Drama</SelectItem>
                      <SelectItem value="Fantasia">Fantasia</SelectItem>
                      <SelectItem value="Reflexão">Reflexão</SelectItem>
                      <SelectItem value="Plot Twist">Plot Twist</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="characters" className="vintage-label">Personagens Principais</Label>
                  <Input
                    id="characters"
                    value={formData.characters}
                    onChange={(e) => handleInputChange('characters', e.target.value)}
                    className="vintage-input"
                    placeholder="Ex: João, Maria, Pedro..."
                  />
                </div>

                <div>
                  <Label htmlFor="synopsis" className="vintage-label">Sinopse</Label>
                  <Textarea
                    id="synopsis"
                    value={formData.synopsis}
                    onChange={(e) => handleInputChange('synopsis', e.target.value)}
                    className="vintage-textarea"
                    placeholder="Digite a sinopse do livro..."
                  />
                </div>

                <div>
                  <Label htmlFor="opinion" className="vintage-label">Minha Opinião</Label>
                  <Textarea
                    id="opinion"
                    value={formData.opinion}
                    onChange={(e) => handleInputChange('opinion', e.target.value)}
                    className="vintage-textarea"
                    placeholder="Compartilhe sua opinião sobre o livro..."
                  />
                </div>

                <div>
                  <Label htmlFor="rating" className="vintage-label">Classificação</Label>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-6 h-6 cursor-pointer ${i < formData.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400'}`}
                        onClick={() => handleRatingChange(i + 1)}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="favoriteQuote" className="vintage-label">Frase Favorita</Label>
                  <Textarea
                    id="favoriteQuote"
                    value={formData.favoriteQuote}
                    onChange={(e) => handleInputChange('favoriteQuote', e.target.value)}
                    className="vintage-textarea"
                    placeholder="Digite sua frase favorita do livro..."
                  />
                </div>

                <div className="flex gap-4">
                  <Button type="submit" className="vintage-button">
                    {editingBook ? 'Atualizar Livro' : 'Adicionar Livro'}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={resetForm}
                    className="vintage-button-outline"
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Books Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBooks.map((book) => {
            const IconComponent = categoryIcons[book.category] || BookOpen
            return (
              <Card key={book.id} className="vintage-book-card">
                <CardContent className="p-6">
                  {book.cover && (
                    <div className="mb-4 flex justify-center">
                      <img 
                        src={book.cover} 
                        alt={`Capa de ${book.title}`}
                        className="w-32 h-48 object-cover rounded vintage-book-cover"
                      />
                    </div>
                  )}
                  
                  <div className="space-y-3">
                    <div>
                      <h3 className="vintage-book-title">{book.title}</h3>
                      <p className="vintage-book-author">por {book.author}</p>
                    </div>

                    {book.category && (
                      <div className="flex items-center gap-2">
                        <IconComponent className="w-4 h-4 vintage-icon" />
                        <Badge className="vintage-badge">{book.category}</Badge>
                      </div>
                    )}

                    {book.rating > 0 && (
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${i < book.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400'}`}
                          />
                        ))}
                      </div>
                    )}

                    <div className="vintage-book-details">
                      {book.format && <p><strong>Formato:</strong> {book.format}</p>}
                      {book.startDate && <p><strong>Início:</strong> {new Date(book.startDate).toLocaleDateString('pt-BR')}</p>}
                      {book.endDate && <p><strong>Término:</strong> {new Date(book.endDate).toLocaleDateString('pt-BR')}</p>}
                      {book.characters && <p><strong>Personagens:</strong> {book.characters}</p>}
                    </div>

                    {book.synopsis && (
                      <div className="vintage-quote">
                        <p><strong>Sinopse:</strong> {book.synopsis}</p>
                      </div>
                    )}

                    {book.opinion && (
                      <div className="vintage-quote">
                        <p><strong>Minha Opinião:</strong> {book.opinion}</p>
                      </div>
                    )}

                    {book.favoriteQuote && (
                      <blockquote className="vintage-quote">
                        "{book.favoriteQuote}"
                      </blockquote>
                    )}

                    <div className="flex gap-2">
                      <Button
                        onClick={() => toggleStatus(book.id, book.status)}
                        className={`flex-1 ${book.status === 'finalizado' ? 'vintage-button-finished' : 'vintage-button-reading'}`}
                      >
                        {book.status === 'finalizado' ? '✓ Finalizado' : '📖 Em Leitura'}
                      </Button>
                      
                      <Button
                        onClick={() => handleEdit(book)}
                        variant="outline"
                        size="sm"
                        className="vintage-button-outline"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      
                      <Button
                        onClick={() => handleDelete(book.id)}
                        variant="outline"
                        size="sm"
                        className="vintage-button-delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {filteredBooks.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 mx-auto mb-4 vintage-icon" />
            <h3 className="vintage-empty-title">Nenhum livro encontrado</h3>
            <p className="vintage-empty-text">
              {selectedCategory === 'all' 
                ? 'Adicione seu primeiro livro para começar!' 
                : `Nenhum livro encontrado na categoria "${selectedCategory}".`
              }
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default App

