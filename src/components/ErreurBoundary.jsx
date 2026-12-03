import { Component } from 'react'

// Seule exception aux composants fonctionnels (AGENTS.md §3) : React n'a pas d'équivalent en hook.
// Attrape une erreur d'un sous-arbre (ex. la 3D qui ne démarre pas) et affiche un repli.
export default class ErreurBoundary extends Component {
  state = { erreur: null }

  static getDerivedStateFromError(erreur) {
    return { erreur }
  }

  componentDidCatch(erreur) {
    console.error('[ErreurBoundary]', erreur)
    this.props.onErreur?.(erreur)
  }

  render() {
    return this.state.erreur ? (this.props.repli ?? null) : this.props.children
  }
}
