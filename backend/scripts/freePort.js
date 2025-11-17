const killPort = require('kill-port');

const port = Number(process.env.PORT || 5000);

async function freePort(targetPort) {
  try {
    await killPort(targetPort, 'tcp');
    console.log(`🔧 Cleared port ${targetPort} before starting the server.`);
  } catch (err) {
    if (err && /not running/i.test(err.message)) {
      console.log(`ℹ️  Port ${targetPort} was already free.`);
    } else {
      console.warn(`⚠️  Could not free port ${targetPort}: ${err.message}`);
    }
  }
}

freePort(port);
