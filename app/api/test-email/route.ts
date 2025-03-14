import { NextResponse } from 'next/server';
import { testEmailSending } from '@/app/lib/email/index';

export async function GET() {
  try {
    console.log('🧪 Test d\'envoi d\'email via API...');
    const result = await testEmailSending();
    
    if (result) {
      return NextResponse.json({ 
        success: true, 
        message: 'Email de test envoyé avec succès. Vérifiez la console pour plus de détails.' 
      });
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Échec de l\'envoi de l\'email de test. Vérifiez la console pour plus de détails.' 
      }, { status: 500 });
    }
  } catch (error) {
    console.error('❌ Erreur lors du test d\'envoi d\'email:', error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Erreur inconnue' 
    }, { status: 500 });
  }
} 