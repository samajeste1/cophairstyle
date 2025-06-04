#!/usr/bin/env node

const http = require('http');

const pages = [
  '/',
  '/about',
  '/gallery', 
  '/testimonials',
  '/contact',
  '/booking'
];

const baseUrl = 'http://localhost:3000';

async function testPage(path) {
  return new Promise((resolve) => {
    const url = `${baseUrl}${path}`;
    const req = http.get(url, (res) => {
      resolve({
        path,
        status: res.statusCode,
        success: res.statusCode === 200
      });
    });
    
    req.on('error', (err) => {
      resolve({
        path,
        status: 'ERROR',
        success: false,
        error: err.message
      });
    });
    
    req.setTimeout(5000, () => {
      req.destroy();
      resolve({
        path,
        status: 'TIMEOUT',
        success: false,
        error: 'Request timeout'
      });
    });
  });
}

async function testAllPages() {
  console.log('🧪 Test des pages du site CopHairStyle...\n');
  
  const results = [];
  
  for (const page of pages) {
    const result = await testPage(page);
    results.push(result);
    
    const status = result.success ? '✅' : '❌';
    const statusText = result.success ? 'OK' : `ERREUR (${result.status})`;
    
    console.log(`${status} ${page.padEnd(15)} - ${statusText}`);
    
    if (!result.success && result.error) {
      console.log(`   └─ ${result.error}`);
    }
  }
  
  const successCount = results.filter(r => r.success).length;
  const totalCount = results.length;
  
  console.log(`\n📊 Résultats: ${successCount}/${totalCount} pages fonctionnelles`);
  
  if (successCount === totalCount) {
    console.log('🎉 Tous les tests sont passés avec succès !');
    process.exit(0);
  } else {
    console.log('⚠️  Certaines pages ont des problèmes.');
    process.exit(1);
  }
}

// Vérifier que le serveur est démarré
console.log('🔍 Vérification que le serveur est démarré...');
testPage('/').then((result) => {
  if (result.success) {
    console.log('✅ Serveur détecté, démarrage des tests...\n');
    testAllPages();
  } else {
    console.log('❌ Serveur non accessible. Assurez-vous que `pnpm dev` est lancé.');
    console.log('   URL testée:', baseUrl);
    process.exit(1);
  }
}); 