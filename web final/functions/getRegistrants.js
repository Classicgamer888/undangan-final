const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

exports.handler = async (event, context) => {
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
    const [rows] = await connection.execute('SELECT * FROM pendaftar');
    return {
      statusCode: 200,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(rows)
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