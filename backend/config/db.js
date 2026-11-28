const dns = require('dns');
const mongoose = require('mongoose');

const PUBLIC_DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];
const LOOPBACK_DNS = new Set(['127.0.0.1', '::1']);

function hasOnlyLoopbackDns(servers) {
  return servers.length === 0 || servers.every((server) => LOOPBACK_DNS.has(server));
}

function isSrvDnsError(error) {
  const message = error?.message || '';
  return message.includes('querySrv') || message.includes('queryTxt');
}

// Connects Express to MongoDB using the MONGO_URI environment variable.
async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('Missing MONGO_URI in backend/.env');
    process.exit(1);
  }

  const isSrvUri = mongoUri.startsWith('mongodb+srv://');
  let usedPublicDns = false;

  // Node.js on Windows may default c-ares to loopback DNS, which refuses Atlas SRV lookups.
  if (isSrvUri && hasOnlyLoopbackDns(dns.getServers())) {
    dns.setServers(PUBLIC_DNS_SERVERS);
    usedPublicDns = true;
  }

  try {
    let conn;
    try {
      conn = await mongoose.connect(mongoUri);
    } catch (error) {
      if (!isSrvUri || usedPublicDns || !isSrvDnsError(error)) {
        throw error;
      }
      dns.setServers(PUBLIC_DNS_SERVERS);
      conn = await mongoose.connect(mongoUri);
    }
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    console.error(
      'Make sure MongoDB is running locally or update MONGO_URI in backend/.env.'
    );
    process.exit(1);
  }
}

module.exports = connectDB;
