const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// ⚠️ IMPORTANTE: Coloca tu archivo de credenciales aquí
const CREDENTIALS_PATH = path.join(__dirname, 'firebase-credentials.json');

if (!fs.existsSync(CREDENTIALS_PATH)) {
  console.error('❌ ERROR: No encontré firebase-credentials.json en', CREDENTIALS_PATH);
  console.error('Descargalo de: Firebase Console → Configuración → Cuentas de servicio → Generar clave privada');
  process.exit(1);
}

// Inicializar Firebase Admin
const serviceAccount = require(CREDENTIALS_PATH);
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const TEST_USER_ID = 'TS9vdHKcNkc0';

async function deleteTestOrders() {
  try {
    console.log(`🔍 Buscando pedidos del usuario de prueba: ${TEST_USER_ID}...`);

    const snapshot = await db.collection('orders')
      .where('userId', '==', TEST_USER_ID)
      .get();

    if (snapshot.empty) {
      console.log('✅ No hay pedidos para eliminar');
      process.exit(0);
    }

    console.log(`📊 Encontrados ${snapshot.size} pedidos para eliminar`);

    // Mostrar los pedidos antes de eliminar
    snapshot.docs.forEach((doc, index) => {
      const data = doc.data();
      console.log(`  ${index + 1}. Orden #${doc.id.slice(0, 8)} - $${data.breakdown?.total || 'N/A'}`);
    });

    console.log('\n⏳ Eliminando...');

    let deleted = 0;
    for (const doc of snapshot.docs) {
      await doc.ref.delete();
      deleted++;
      console.log(`  ✓ Eliminada orden #${doc.id.slice(0, 8)}`);
    }

    console.log(`\n✅ ${deleted} pedidos eliminados correctamente`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

deleteTestOrders();
