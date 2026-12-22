import { useQuery } from '@apollo/client/react'
import { FILTERED_BOOKS } from '../queries'

const Recommendations = ({ show }) => {

  const result = useQuery(FILTERED_BOOKS, {
    skip: !show,
  })

  if (!show) {
    return null
  }

  if (result.loading) {
    return <p>Loading books...</p>
  }

  if (result.error) {
    return <p>Could not load books: {result.error.message}</p>
  }

  if (!result.data) {
    return <p>No book data available.</p>
  }

  return (
    <div>
      <h2>recommendations</h2>
      <p>
        books in your favorite genre: <span>{result.data.me?.favoriteGenre || 'unknown'}</span>
      </p>
      <table>
        <tbody>
          <tr>
            <th></th>
            <th>author</th>
            <th>published</th>
          </tr>
          {result.data.filteredBooks.map((book) => (
            <tr key={book.id}>
              <td>{book.title}</td>
              <td>{book.author.name}</td>
              <td>{book.published}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Recommendations
