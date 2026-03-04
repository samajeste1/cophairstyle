// Importation de la bibliothèque Zod pour la validation de schémas
import { z } from 'zod';

// Schéma pour la connexion
// Définition du schéma de validation pour le formulaire de connexion
export const loginSchema = z.object({
  // Validation de l'email : doit être une chaîne de caractères et un email valide
  email: z.string().email({ message: 'Adresse email invalide' }),
  // Validation du mot de passe : doit contenir au minimum 6 caractères
  password: z.string().min(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' }),
});

// Schéma pour l'inscription
// Définition du schéma de validation pour le formulaire d'inscription
export const registerSchema = z.object({
  // Validation du nom : doit contenir au minimum 2 caractères
  name: z.string().min(2, { message: 'Le nom doit contenir au moins 2 caractères' }),
  // Validation de l'email : doit être une chaîne de caractères et un email valide
  email: z.string().email({ message: 'Adresse email invalide' }),
  // Validation du mot de passe : doit contenir au minimum 6 caractères
  password: z.string().min(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' }),
  // Validation de la confirmation du mot de passe : doit contenir au minimum 6 caractères
  confirmPassword: z.string().min(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' }),
// Ajout d'une règle de raffinement : vérification que le mot de passe et sa confirmation sont identiques
}).refine(data => data.password === data.confirmPassword, {
  // Message d'erreur affiché si les mots de passe ne correspondent pas
  message: 'Les mots de passe ne correspondent pas',
  // Chemin du champ où l'erreur sera associée
  path: ['confirmPassword'],
});

// Schéma pour la demande de réinitialisation de mot de passe
// Définition du schéma de validation pour le formulaire de demande de réinitialisation
export const forgotPasswordSchema = z.object({
  // Validation de l'email : doit être une chaîne de caractères et un email valide
  email: z.string().email({ message: 'Adresse email invalide' }),
});

// Schéma pour la réinitialisation de mot de passe
// Définition du schéma de validation pour le formulaire de réinitialisation du mot de passe
export const resetPasswordSchema = z.object({
  // Validation du nouveau mot de passe : doit contenir au minimum 6 caractères
  password: z.string().min(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' }),
  // Validation de la confirmation du nouveau mot de passe : doit contenir au minimum 6 caractères
  confirmPassword: z.string().min(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' }),
  // Validation du token de réinitialisation : doit être une chaîne non vide
  token: z.string(),
// Ajout d'une règle de raffinement : vérification que le mot de passe et sa confirmation sont identiques
}).refine(data => data.password === data.confirmPassword, {
  // Message d'erreur affiché si les mots de passe ne correspondent pas
  message: 'Les mots de passe ne correspondent pas',
  // Chemin du champ où l'erreur sera associée
  path: ['confirmPassword'],
});

// Types dérivés des schémas
// Type TypeScript inféré automatiquement à partir du schéma de connexion
export type LoginFormData = z.infer<typeof loginSchema>;
// Type TypeScript inféré automatiquement à partir du schéma d'inscription
export type RegisterFormData = z.infer<typeof registerSchema>;
// Type TypeScript inféré automatiquement à partir du schéma de demande de réinitialisation
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
// Type TypeScript inféré automatiquement à partir du schéma de réinitialisation de mot de passe
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
