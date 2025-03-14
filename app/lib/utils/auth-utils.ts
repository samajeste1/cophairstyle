import { randomBytes, scrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const scryptAsync = promisify(scrypt);

// Générer un token aléatoire pour la vérification d'email ou la réinitialisation de mot de passe
export function generateToken(length: number = 32): string {
  return randomBytes(length).toString('hex');
}

// Hasher un mot de passe
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const hash = await scryptAsync(password, salt, 64) as Buffer;
  
  // Stocker le sel avec le hash pour la vérification ultérieure
  return `${salt}:${hash.toString('hex')}`;
}

// Vérifier un mot de passe
export async function verifyPassword(storedPassword: string, suppliedPassword: string): Promise<boolean> {
  console.log('Début de la vérification du mot de passe');
  console.log('Format du mot de passe stocké:', storedPassword);
  
  if (!storedPassword || !storedPassword.includes(':')) {
    console.log('Format du mot de passe stocké invalide');
    return false;
  }

  const [salt, storedHash] = storedPassword.split(':');
  console.log('Sel extrait:', salt);
  console.log('Hash stocké:', storedHash);
  
  const hash = await scryptAsync(suppliedPassword, salt, 64) as Buffer;
  console.log('Nouveau hash calculé:', hash.toString('hex'));
  
  // Créer un buffer du hash stocké pour la comparaison
  const storedHashBuffer = Buffer.from(storedHash, 'hex');
  
  // Vérifier si les hashs correspondent en utilisant une comparaison à temps constant
  const result = storedHashBuffer.length === hash.length && 
                timingSafeEqual(storedHashBuffer, hash);
  
  console.log('Résultat de la comparaison:', result);
  return result;
}

// Vérifier si un token est expiré
export function isTokenExpired(expiryDate: Date | undefined): boolean {
  if (!expiryDate) return true;
  return new Date() > expiryDate;
}

// Générer une date d'expiration (par défaut: 1 heure)
export function generateExpiryDate(hours: number = 1): Date {
  const expiryDate = new Date();
  expiryDate.setHours(expiryDate.getHours() + hours);
  return expiryDate;
} 