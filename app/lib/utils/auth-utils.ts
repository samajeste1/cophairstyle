// Importation des fonctions cryptographiques : randomBytes (génération aléatoire), scrypt (hachage), timingSafeEqual (comparaison sécurisée)
import { randomBytes, scrypt, timingSafeEqual } from 'crypto';
// Importation de promisify pour convertir les fonctions callback en fonctions async/await
import { promisify } from 'util';

// Conversion de la fonction scrypt (basée sur callback) en version asynchrone utilisant les promesses
const scryptAsync = promisify(scrypt);

// Générer un token aléatoire pour la vérification d'email ou la réinitialisation de mot de passe
// Fonction qui génère un token hexadécimal aléatoire, par défaut de 32 octets (64 caractères hex)
export function generateToken(length: number = 32): string {
  // Génération de bytes aléatoires et conversion en chaîne hexadécimale
  return randomBytes(length).toString('hex');
}

// Hasher un mot de passe
// Fonction asynchrone qui prend un mot de passe en clair et retourne un hash sécurisé
export async function hashPassword(password: string): Promise<string> {
  // Génération d'un sel aléatoire de 16 octets converti en hexadécimal
  const salt = randomBytes(16).toString('hex');
  // Hachage du mot de passe avec le sel en utilisant l'algorithme scrypt, produisant un hash de 64 octets
  const hash = await scryptAsync(password, salt, 64) as Buffer;

  // Stocker le sel avec le hash pour la vérification ultérieure
  // Format de stockage : "sel:hash" séparés par deux-points
  return `${salt}:${hash.toString('hex')}`;
}

// Vérifier un mot de passe
// Fonction asynchrone qui compare un mot de passe fourni avec un mot de passe hashé stocké
export async function verifyPassword(storedPassword: string, suppliedPassword: string): Promise<boolean> {
  // Affichage d'un message de log pour le début de la vérification
  console.log('Début de la vérification du mot de passe');
  // Affichage du format du mot de passe stocké pour le débogage
  console.log('Format du mot de passe stocké:', storedPassword);

  // Vérification que le mot de passe stocké existe et contient le séparateur ':'
  if (!storedPassword || !storedPassword.includes(':')) {
    // Affichage d'un message si le format est invalide
    console.log('Format du mot de passe stocké invalide');
    // Retourne false car le format est invalide
    return false;
  }

  // Extraction du sel et du hash à partir du mot de passe stocké (format "sel:hash")
  const [salt, storedHash] = storedPassword.split(':');
  // Affichage du sel extrait pour le débogage
  console.log('Sel extrait:', salt);
  // Affichage du hash stocké pour le débogage
  console.log('Hash stocké:', storedHash);

  // Hachage du mot de passe fourni avec le même sel pour comparaison
  const hash = await scryptAsync(suppliedPassword, salt, 64) as Buffer;
  // Affichage du nouveau hash calculé pour le débogage
  console.log('Nouveau hash calculé:', hash.toString('hex'));

  // Créer un buffer du hash stocké pour la comparaison
  // Conversion de la chaîne hexadécimale du hash stocké en Buffer
  const storedHashBuffer = Buffer.from(storedHash, 'hex');

  // Vérifier si les hashs correspondent en utilisant une comparaison à temps constant
  // La comparaison à temps constant empêche les attaques par mesure du temps de réponse
  const result = storedHashBuffer.length === hash.length &&
                timingSafeEqual(storedHashBuffer, hash);

  // Affichage du résultat de la comparaison (true/false) pour le débogage
  console.log('Résultat de la comparaison:', result);
  // Retourne le résultat de la vérification
  return result;
}

// Vérifier si un token est expiré
// Fonction qui vérifie si une date d'expiration est dépassée
export function isTokenExpired(expiryDate: Date | undefined): boolean {
  // Si aucune date d'expiration n'est fournie, considère le token comme expiré
  if (!expiryDate) return true;
  // Compare la date actuelle avec la date d'expiration
  return new Date() > expiryDate;
}

// Générer une date d'expiration (par défaut: 1 heure)
// Fonction qui crée une date d'expiration dans le futur en ajoutant un nombre d'heures
export function generateExpiryDate(hours: number = 1): Date {
  // Création d'un objet Date avec la date et l'heure actuelles
  const expiryDate = new Date();
  // Ajout du nombre d'heures spécifié à la date actuelle
  expiryDate.setHours(expiryDate.getHours() + hours);
  // Retourne la date d'expiration calculée
  return expiryDate;
}
