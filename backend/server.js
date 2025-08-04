require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Arquivo para armazenar os dados
const dataFile = path.join(__dirname, 'books.json');

// Função para ler dados do arquivo
const readBooks = () => {
  try {
    if (fs.existsSync(dataFile)) {
      const data = fs.readFileSync(dataFile, 'utf8');
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error('Erro ao ler arquivo de dados:', error);
    return [];
  }
};

// Função para salvar dados no arquivo
const saveBooks = (books) => {
  try {
    fs.writeFileSync(dataFile, JSON.stringify(books, null, 2));
  } catch (error) {
    console.error('Erro ao salvar arquivo de dados:', error);
  }
};

// Função para gerar ID único
const generateId = () => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

// Rotas da API
app.get('/', (req, res) => {
  res.send('API do Planner de Leitura está funcionando!');
});

// Rota para adicionar um novo livro
app.post('/api/books', (req, res) => {
  try {
    const books = readBooks();
    const newBook = {
      id: generateId(),
      title: req.body.title || '',
      cover: req.body.cover || '',
      author: req.body.author || '',
      startDate: req.body.startDate || '',
      endDate: req.body.endDate || '',
      format: req.body.format || '',
      favoriteQuote: req.body.favoriteQuote || '',
      characters: req.body.characters || "",
      category: req.body.category || "",
      status: req.body.status || "em leitura",
      synopsis: req.body.synopsis || "",
      opinion: req.body.opinion || "",
      rating: req.body.rating || 0,
      createdAt: new Date().toISOString()    };
    
    books.push(newBook);
    saveBooks(books);
    res.status(201).json(newBook);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Rota para obter todos os livros
app.get('/api/books', (req, res) => {
  try {
    const books = readBooks();
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Rota para obter um livro por ID
app.get('/api/books/:id', (req, res) => {
  try {
    const books = readBooks();
    const book = books.find(b => b.id === req.params.id);
    if (!book) return res.status(404).json({ message: 'Livro não encontrado' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Rota para atualizar um livro
app.put('/api/books/:id', (req, res) => {
  try {
    const books = readBooks();
    const bookIndex = books.findIndex(b => b.id === req.params.id);
    if (bookIndex === -1) return res.status(404).json({ message: 'Livro não encontrado' });
    
    books[bookIndex] = { ...books[bookIndex], ...req.body, updatedAt: new Date().toISOString() };
    saveBooks(books);
    res.json(books[bookIndex]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Rota para deletar um livro
app.delete('/api/books/:id', (req, res) => {
  try {
    const books = readBooks();
    const bookIndex = books.findIndex(b => b.id === req.params.id);
    if (bookIndex === -1) return res.status(404).json({ message: 'Livro não encontrado' });
    
    books.splice(bookIndex, 1);
    saveBooks(books);
    res.json({ message: 'Livro deletado com sucesso' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Rota para filtrar livros por categoria
app.get('/api/books/category/:category', (req, res) => {
  try {
    const books = readBooks();
    const filteredBooks = books.filter(book => book.category === req.params.category);
    res.json(filteredBooks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Iniciar o servidor
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});


