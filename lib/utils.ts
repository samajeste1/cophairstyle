// Importation de clsx pour combiner conditionnellement des classes CSS et du type ClassValue pour le typage
import { clsx, type ClassValue } from "clsx"
// Importation de twMerge pour fusionner intelligemment les classes Tailwind CSS (résoudre les conflits)
import { twMerge } from "tailwind-merge"

// Fonction utilitaire cn (classNames) qui combine clsx et twMerge pour gérer les classes CSS
// clsx permet de combiner conditionnellement des classes, twMerge résout les conflits Tailwind
export function cn(...inputs: ClassValue[]) {
  // Combiner les classes avec clsx puis fusionner les conflits Tailwind avec twMerge
  return twMerge(clsx(inputs))
}
