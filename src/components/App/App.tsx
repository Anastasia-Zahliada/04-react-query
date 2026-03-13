import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import ReactPaginate from 'react-paginate'
import toast, { Toaster } from 'react-hot-toast'
import ErrorMessage from '../ErrorMessage/ErrorMessage'
import Loader from '../Loader/Loader'
import MovieGrid from '../MovieGrid/MovieGrid'
import MovieModal from '../MovieModal/MovieModal'
import SearchBar from '../SearchBar/SearchBar'
import { fetchMovies } from '../../services/movieService'
import type { Movie } from '../../types/movie'
import styles from './App.module.css'

interface PageChangeEvent {
  selected: number
}

function App() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [searchVersion, setSearchVersion] = useState(0)
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null)

  const { data, isError, isPending, isFetching } = useQuery({
    queryKey: ['movies', query, page, searchVersion],
    queryFn: () => fetchMovies(query, page),
    enabled: query !== '',
    placeholderData: keepPreviousData,
  })

  useEffect(() => {
    if (data && data.results.length === 0) {
      toast.error('No movies found for your request.')
    }
  }, [data])

  const handleSearch = (nextQuery: string) => {
    setQuery(nextQuery)
    setPage(1)
    setSearchVersion((prevVersion) => prevVersion + 1)
    setSelectedMovie(null)
  }

  const handleCloseModal = () => {
    setSelectedMovie(null)
  }

  const handlePageChange = ({ selected }: PageChangeEvent) => {
    setPage(selected + 1)
    setSelectedMovie(null)
  }

  const movies = data?.results ?? []
  const totalPages = data?.total_pages ?? 0
  const showLoader = query !== '' && (isPending || isFetching)

  return (
    <div className={styles.app}>
      <SearchBar onSubmit={handleSearch} />
      <Toaster position="top-center" />

      {showLoader && <Loader />}
      {isError && !isPending && <ErrorMessage />}
      {!isError && totalPages > 1 && (
        <ReactPaginate
          pageCount={totalPages}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          onPageChange={handlePageChange}
          forcePage={page - 1}
          containerClassName={styles.pagination}
          activeClassName={styles.active}
          nextLabel="→"
          previousLabel="←"
        />
      )}
      {!isError && movies.length > 0 && (
        <MovieGrid movies={movies} onSelect={setSelectedMovie} />
      )}

      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={handleCloseModal} />
      )}
    </div>
  )
}

export default App
