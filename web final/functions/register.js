const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const caPath = path.join(__dirname, '../certs/cacert.pem');
  const connection = await mysql.createConnection({
    host: 'gateway01.ap-northeast-1.prod.aws.tidbcloud.com',
    port: 4000,
    user: '4SK4MAPDNhMqVyv.root',
    password: process.env.DB_PASSWORD,
    database: 'seminar_db',
    ssl: { ca: fs.readFileSync(caPath) }
  });

  try {
    const { nama, angkatan, kelas, nim } = JSON.parse(event.body);
    if (!nama || !angkatan || !kelas || !nim) {
      return {
        statusCode: 400,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ error: 'Semua field harus diisi!' })
      };
    }

    const [result] = await connection.execute(
      'INSERT INTO pendaftar (nama, angkatan, kelas, nim) VALUES (?, ?, ?, ?)',
      [nama, angkatan, kelas, nim]
    );

    return {
      statusCode: 200,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ message: 'Pendaftaran berhasil!' })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: error.message })
    };
  } finally {
    await connection.end();
  }
};