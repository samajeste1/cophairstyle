// Importation du composant Image optimisé de Next.js pour le chargement d'images performant
import Image from 'next/image'
// Importation du hook useState pour gérer l'état de chargement de l'image
import { useState } from 'react'

// Définition de l'interface TypeScript pour les propriétés du composant OptimizedImage
interface OptimizedImageProps {
  // URL source de l'image
  src: string
  // Texte alternatif pour l'accessibilité
  alt: string
  // Largeur de l'image en pixels
  width: number
  // Hauteur de l'image en pixels
  height: number
  // Classes CSS additionnelles optionnelles
  className?: string
}

// Exportation par défaut du composant OptimizedImage avec déstructuration des props
export default function OptimizedImage({
  src,
  alt,
  width,
  height,
  className
}: OptimizedImageProps) {
  // État pour suivre si l'image est en cours de chargement (vrai par défaut)
  const [isLoading, setIsLoading] = useState(true)

  // Rendu du composant
  return (
    // Conteneur relatif avec les classes CSS optionnelles
    <div className={`relative ${className}`}>
      {/* Composant Image optimisé de Next.js avec effet de chargement progressif */}
      <Image
        // URL source de l'image
        src={src}
        // Texte alternatif pour l'accessibilité et le SEO
        alt={alt}
        // Largeur de l'image
        width={width}
        // Hauteur de l'image
        height={height}
        // Classes CSS avec transition et effet visuel pendant/après le chargement
        className={`
          duration-700 ease-in-out
          ${isLoading ? 'scale-110 blur-2xl grayscale' : 'scale-100 blur-0 grayscale-0'}
        `}
        // Fonction appelée quand l'image est complètement chargée : désactive l'état de chargement
        onLoadingComplete={() => setIsLoading(false)}
        // Priorité de chargement élevée (pas de lazy loading) pour un affichage rapide
        priority={true}
      />
    </div>
  )
}
