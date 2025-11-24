const fs = require('fs');
const { faker } = require('@faker-js/faker/locale/es_MX'); // Datos en Español MX
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const dbFirestore = admin.firestore();

// CONFIGURACIÓN: Cuántos datos quieres
const CONFIG = {
  users: 20,
  cases: 10,
  reports: 5,
  donations: 15,
  auditLogs: 8
};

    async function seedDataBase() {
    const usersRef = dbFirestore.collection('users');
    const userIds = [];
    const usersData = [];

    // 1. GENERAR USUARIOS
    for (let i = 0; i < CONFIG.users; i++) {
    const isAdmin = i < 2; // Los primeros 2 serán admins
    const nuevoUsuario = {
        nombre: faker.person.firstName(),
        apellido: faker.person.lastName(),
        email: faker.internet.email(),
        telefono: faker.phone.number(),
        rol: isAdmin ? "ADMIN" : "USUARIO",
        urlFotoPerfil: faker.image.avatar(),
        // Datos INE
        estatusIne: Math.random() < 0.7,
        urlIneFrente: faker.image.urlLoremFlickr({ category: 'business' }), // Placeholder
        fechaRegistro: faker.date.past().toISOString(),
        status: faker.helpers.arrayElement(['activo', 'suspendido', 'bloqueado']),
        };

        const docRef = await usersRef.add(nuevoUsuario);
        userIds.push(docRef.id);
        usersData.push({ ...nuevoUsuario, uid: docRef.id });

    }

    const casesRef = dbFirestore.collection('cases');
    const caseIds = [];
    const casesData = [];
    // 2. GENERAR CASOS (Usando UIDs de usuarios reales)
    for (let i = 0; i < CONFIG.cases; i++) {
        // Elegir un usuario aleatorio de la lista anterior para ser el creador
        const creador = faker.helpers.arrayElement(usersData); 
        
        const nuevoCaso = {
            creador: {
            uid: creador.uid,
            nombreCompleto: `${creador.nombre} ${creador.apellido}`,
            urlFoto: creador.urlFotoPerfil
            },
            titulo: faker.lorem.sentence(4),
            descripcion: faker.lorem.paragraph(),
            montoMeta: parseFloat(faker.finance.amount(5000, 50000, 2)),
            montoRecaudado: parseFloat(faker.finance.amount(0, 4000, 2)),
            estatus: Math.random() < 0.8,
            categorias: faker.helpers.arrayElements(['Salud', 'Educación', 'Vivienda', 'Alimentos', 'Ropa'], 1),
            fechaCreacion: faker.date.recent().toISOString(),
            imagenes: [faker.image.urlLoremFlickr({ category: 'city' })]
        };
        const docRef = await casesRef.add(nuevoCaso);
        caseIds.push(docRef.id);
        casesData.push({ ...nuevoCaso, id: docRef.id });
    }

    // 3. GENERAR REPORTES (Relacionando User y Case)
    for (let i = 0; i < CONFIG.reports; i++) {
        const reportador = faker.helpers.arrayElement(usersData);
        const casoReportado = faker.helpers.arrayElement(casesData); // Reportar un caso existente

        await dbFirestore.collection('reports').add({
            reportador: {
            uid: reportador.uid,
            nombre: reportador.nombre
            },
            casoReportadoId: casoReportado.id, 
            usuarioReportadoId: casoReportado.creador.uid, // Reportamos al dueño del caso
            tipoReporte: faker.helpers.arrayElement(['Fraude', 'Información falsa', 'Contenido inapropiado', 'Otro']),
            descripcion: "Este caso parece falso, la imagen es de internet.",
            estatus: faker.helpers.arrayElement(['pendiente', 'en_revision', 'resuelto']),
            fechaCreacion: faker.date.recent().toISOString()
        });
    }

    // 4. GENERAR DONACIONES
    for (let i = 0; i < CONFIG.donations; i++) {
        const donante = faker.helpers.arrayElement(usersData);
        const caso = faker.helpers.arrayElement(casesData);

        await dbFirestore.collection('donations').add({
            monto: parseFloat(faker.finance.amount(50, 500, 2)),
            fecha: faker.date.recent().toISOString(),
            casoId: caso.id,
            donanteId: donante.uid,
            estatus: "COMPLETADO"
        });
    }

    // 5. GENERAR LOGS AUDITORIA
    const admins = usersData.filter(u => u.rol === "ADMIN");
    const adminReal = admins.length > 0 ? admins[0] : usersData[0];

    for (let i = 0; i < CONFIG.auditLogs; i++) {
        await dbFirestore.collection('audit_logs').add({
            adminUid: adminReal.uid,
            adminNombre: adminReal.nombre,
            accion: faker.helpers.arrayElement(['Alta', 'Bloqueo', 'Caso completado', 'Usuario verificado', 'Edición', 'Eliminación']),
            fecha: faker.date.recent().toISOString(),
            detalles: faker.lorem.sentence()
        });
    }


    const cats = [
        {nombre: "Salud", activa: true, descripcion: "Casos relacionados con necesidades médicas y de salud." },
        {nombre: "Educación", activa: true, descripcion: "Casos relacionados con necesidades educativas." },
        {nombre: "Vivienda", activa: true, descripcion: "Casos relacionados con necesidades de vivienda." },
        {nombre: "Alimentos", activa: true, descripcion: "Casos relacionados con necesidades alimenticias." },
        {nombre: "Ropa", activa: true, descripcion: "Casos relacionados con necesidades de vestimenta." }
    ];

    for (const cat of cats) {
        await dbFirestore.collection('categories').add({
            ...cat,
            fechaCreacion: admin.firestore.Timestamp.now()
        });
    }
    console.log("Base de datos sembrada con éxito.");
}

// GUARDAR EN ARCHIVO JSON
seedDataBase().catch(console.error);