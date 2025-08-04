import { Component } from 'react'
import "./index.css"

const LIMIT = 20

class PokemonCard extends Component {
  state = {
    pokemonList: [],
    nextUrl: `https://pokeapi.co/api/v2/pokemon?offset=0&limit=${LIMIT}`,
    loading: false,
    selectedPokemon: null,
  }

  componentDidMount() {
    this.loadMorePokemon()
    window.addEventListener('scroll', this.handleScroll)
  }

  componentWillUnmount() {
    window.removeEventListener('scroll', this.handleScroll)
  }

  handleScroll = () => {
    const { loading } = this.state
    if (
      window.innerHeight + document.documentElement.scrollTop + 50 >=
        document.documentElement.offsetHeight &&
      !loading
    ) {
      this.loadMorePokemon()
    }
  }

  loadMorePokemon = async () => {
    const { nextUrl, pokemonList } = this.state
    if (!nextUrl) return

    this.setState({ loading: true })

    try {
      const res = await fetch(nextUrl)
      const data = await res.json()

      const detailedData = await Promise.all(
        data.results.map(async (pokemon) => {
          const res = await fetch(pokemon.url)
          return res.json()
        })
      )

      this.setState({
        pokemonList: [...pokemonList, ...detailedData],
        nextUrl: data.next,
        loading: false,
      })
    } catch (error) {
      console.error('Failed to fetch Pokémon:', error)
      this.setState({ loading: false })
    }
  }

  showDetails = (pokemon) => {
    this.setState({ selectedPokemon: pokemon })
  }

  closeDetails = () => {
    this.setState({ selectedPokemon: null })
  }

  render() {
    const { pokemonList, loading, selectedPokemon } = this.state

    return (
      <div className="app">
        <h1>Pokémon List</h1>

        <div className="pokemon-container">
          {pokemonList.map((pokemon) => (
            <div
              key={pokemon.id}
              className="pokemon-card"
              onClick={() => this.showDetails(pokemon)}
            >
              <img src={pokemon.sprites.front_default} alt={pokemon.name} />
              <h3>{pokemon.name}</h3>
            </div>
          ))}
        </div>

        {loading && <p>Loading more Pokémon...</p>}

        {selectedPokemon && (
          <div className="pokemon-details">
            <h2>{selectedPokemon.name}</h2>
            <img
              src={selectedPokemon.sprites.front_default}
              alt={selectedPokemon.name}
            />
            <p>
              <strong>Height:</strong> {selectedPokemon.height}
            </p>
            <p>
              <strong>Weight:</strong> {selectedPokemon.weight}
            </p>
            <p>
              <strong>Types:</strong>
              {selectedPokemon.types.map((t) => t.type.name).join(', ')}
            </p>
            <button onClick={this.closeDetails}>Close</button>
          </div>
        )}
      </div>
    )
  }
}

export default PokemonCard
