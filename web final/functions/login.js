const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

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
    const { username, password } = JSON.parse(event.body);
    const hashedPassword = crypto.createHash('md5').update(password).digest('hex');

    const [rows] = await connection.execute(
      'SELECT * FROM admin WHERE username = ? AND password = ?',
      [username, hashedPassword]
    );

    if (rows.length > 0) {
      return {
        statusCode: 200,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ message: 'Login berhasil!' })
      };
    } else {
      return {
        statusCode: 401,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ error: 'Username atau password salah!' })
      };
    }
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