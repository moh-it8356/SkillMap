const env = require('./config/env');
const app = require('./app');
const db = require('./config/db');

const PORT = env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log('====================================================');
  console.log(`🗺️  SkillMap Full-Stack Platform`);
  console.log(`🚀 Server listening on:  http://localhost:${PORT}`);
  console.log(`📁 Frontend Interface:   http://localhost:${PORT}/`);
  console.log(`🔌 API Base Endpoint:   http://localhost:${PORT}/api`);
  console.log(`📊 Environment:         ${env.NODE_ENV}`);
  console.log(`💾 Database Engine:     ${env.DB_ENGINE}`);
  console.log('====================================================\n');
});

// Handle port conflict gracefully
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n⚠️  Port ${PORT} is currently in use.`);
    console.error(`   To free port ${PORT} in PowerShell, run:`);
    console.error(`   Stop-Process -Id (Get-NetTCPConnection -LocalPort ${PORT} -ErrorAction SilentlyContinue).OwningProcess -Force\n`);
    process.exit(1);
  } else {
    throw err;
  }
});

// Graceful shutdown
function shutdown(signal) {
  console.log(`\n🛑 Received ${signal}. Gracefully shutting down SkillMap server...`);
  server.close(() => {
    db.close();
    console.log('✅ Closed HTTP connections and Database pool. Exit complete.\n');
    process.exit(0);
  });

  // Force exit after 5 seconds if lingering
  setTimeout(() => {
    console.error('⚠️ Forcefully terminating after timeout');
    process.exit(1);
  }, 5000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = server;
