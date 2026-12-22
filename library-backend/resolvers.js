const { GraphQLError } = require('graphql')
const Book = require('./models/book')
const Author = require('./models/author')
const User = require('./models/user')
const jwt = require('jsonwebtoken')
require('dotenv').config()

const resolvers = {
  Query: {
    bookCount: async () => Book.countDocuments(),
    authorCount: async () => Author.countDocuments(),
    allBooks: async (root, args) => {
      const filters = {}

      if (args.genre) {
        filters.genres = args.genre
      }

      return Book.find(filters)
    },
    filteredBooks: async (root, args, context) => {
      if (!context.currentUser) {
        throw new GraphQLError('not authenticated', {
          extensions: {
            code: 'UNAUTHENTICATED',
          }
        })
      }

      return Book.find({ genres: context.currentUser.favoriteGenre })
    }, 
    allAuthors: async () => Author.find({}),
    me: (root, args, context) => {
        return context.currentUser
    }
  },
  Author: {
    bookCount: async (author) => Book.countDocuments({ author: author._id }),
  },
  Book: {
    author: async (book) => Author.findById(book.author),
  },
  Mutation: {
    addBook: async (root, args, context) => {
      const currentUser = context.currentUser
    
      if (!currentUser) {
        throw new GraphQLError('not authenticated', {
          extensions: {
            code: 'UNAUTHENTICATED',
          }
        })
      }

      const existingBook = await Book.exists({ title: args.title })

      if (existingBook) {
        console.log(`The title is a duplicate: ${args.title}`)
        throw new GraphQLError(`Book title must be unique: ${args.title}`, {
          extensions: {
            code: 'BAD_USER_INPUT',
            invalidArgs: args.title,
          },
        })
      }

      if (args.title.length < 5) {
        console.log(`The title is too short: ${args.title}`)
        throw new GraphQLError(`Book title must be at least 5 characters long: ${args.title}`, {
          extensions: {
            code: 'BAD_USER_INPUT',
            invalidArgs: args.title,
          },
        })
      }

      let author = await Author.findOne({ name: args.author })

      if (!author) {
        if (args.author.length < 4) {
          console.log(`Name of the author is too short: ${args.author}`)
          throw new GraphQLError(`Name of the author must be longer than four characters: ${args.author}`, {
            extensions: {
                code: 'BAD_USER_INPUT',
                invalidArgs: args.author,
            },
          })
        }
        author = await new Author({ name: args.author }).save()
      }

      const book = new Book({
        title: args.title,
        published: args.published,
        author: author._id,
        genres: args.genres,
      })

      return book.save()
    },
    addAuthor: async (root, args) => {
      const existingAuthor = await Author.exists({ name: args.name })

      if (existingAuthor) {
        throw new GraphQLError(`Author already exists: ${args.name}`, {
          extensions: {
            code: 'BAD_USER_INPUT',
            invalidArgs: args.name,
          },
        })
      }

      return new Author({ name: args.name }).save()
    },
    editAuthor: async (root, args, context) => {
      const currentUser = context.currentUser
    
      if (!currentUser) {
        throw new GraphQLError('not authenticated', {
          extensions: {
            code: 'UNAUTHENTICATED',
          }
        })
      }
      const author = await Author.findOne({ name: args.name })
      if (!author) {
        return null
      }

      author.born = args.setBornTo

      try {
        author.save()
      } catch (error) {
        throw new GraphQLError(`Saving born year failed: ${error.message}`, {
            extensions: {
            code: 'BAD_USER_INPUT',
            invalidArgs: args.setBornTo,
            error,
            },
        })
    }

      return author
    },
    createUser: async (root, args) => {
    const user = new User({ username: args.username, favoriteGenre: args.favoriteGenre })

    return user.save()
        .catch(error => {
            throw new GraphQLError(`Creating the user failed: ${error.message}`, {
            extensions: {
                code: 'BAD_USER_INPUT',
                invalidArgs: args.username,
                error
            }
            })
        })
    },
    login: async (root, args) => {
        const user = await User.findOne({ username: args.username })
        console.log('1')
        if ( !user || args.password !== 'secret' ) {
        throw new GraphQLError('login failed, wrong credentials', {
            extensions: {
            code: 'BAD_USER_INPUT'
            }
        })        
        }
        console.log('2')
        const userForToken = {
          username: user.username,
          id: user._id,
        }
        console.log('3')
        return { value: jwt.sign(userForToken, process.env.JWT_SECRET) }
    },
    _resetDatabase: async () => {
      if (process.env.NODE_ENV !== 'test') {
        throw new GraphQLError('_resetDatabase is only available in test mode')
      }
      await Author.deleteMany({})
      await Book.deleteMany({})
      await User.deleteMany({})
      return true
    },
  },
}

module.exports = resolvers