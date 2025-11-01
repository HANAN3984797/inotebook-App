#!/usr/bin/env node

/**
 * Backend Server Daemon Script
 * Keeps the Node.js backend server running persistently
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PID_FILE = path.join(__dirname, 'server-daemon.pid');
const LOG_FILE = path.join(__dirname, 'server-daemon.log');

class ServerDaemon {
  constructor() {
    this.serverProcess = null;
    this.isRunning = false;
    this.restartAttempts = 0;
    this.maxRestartAttempts = 5;
  }

  log(message) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;
    console.log(message);
    fs.appendFileSync(LOG_FILE, logMessage);
  }

  savePid(pid) {
    if (pid !== undefined && pid !== null) {
      fs.writeFileSync(PID_FILE, pid.toString());
      this.log(`Saved PID ${pid} to ${PID_FILE}`);
    } else {
      this.log('Warning: PID is undefined or null, cannot save PID file');
    }
  }

  removePidFile() {
    if (fs.existsSync(PID_FILE)) {
      fs.unlinkSync(PID_FILE);
      this.log('Removed PID file');
    }
  }

  checkExistingProcess() {
    if (!fs.existsSync(PID_FILE)) {
      return false;
    }

    try {
      const pid = parseInt(fs.readFileSync(PID_FILE, 'utf8'));
      this.log(`Checking if process ${pid} is still running...`);

      // Check if process exists
      try {
        process.kill(pid, 0);
        this.log(`Process ${pid} is still running`);
        return true;
      } catch (e) {
        this.log(`Process ${pid} is not running, cleaning up`);
        this.removePidFile();
        return false;
      }
    } catch (error) {
      this.log(`Error checking existing process: ${error.message}`);
      this.removePidFile();
      return false;
    }
  }

  startServer() {
    this.log('Starting backend server...');

    // Set persistent mode environment variable
    const env = {
      ...process.env,
      PERSISTENT_MODE: 'true',
      NODE_ENV: 'development'
    };

    // Start the server with nodemon for auto-restart on file changes
    this.serverProcess = spawn('npx', ['nodemon', 'index.js'], {
      cwd: __dirname,
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: env
    });

    this.isRunning = true;
    this.savePid(this.serverProcess.pid);
    this.restartAttempts = 0;

    this.log(`Backend server started with PID: ${this.serverProcess.pid}`);

    // Handle process events
    this.serverProcess.on('exit', (code, signal) => {
      this.isRunning = false;
      this.log(`Backend server exited with code ${code}, signal ${signal}`);

      // Auto-restart if not manually stopped
      if (code !== 0 && code !== null && this.restartAttempts < this.maxRestartAttempts) {
        this.restartAttempts++;
        this.log(`Auto-restarting server (attempt ${this.restartAttempts}/${this.maxRestartAttempts})`);
        setTimeout(() => this.startServer(), 2000);
      } else {
        this.removePidFile();
      }
    });

    this.serverProcess.on('error', (error) => {
      this.isRunning = false;
      this.log(`Backend server error: ${error.message}`);
      this.removePidFile();
    });

    // Pipe output to log file
    if (this.serverProcess.stdout) {
      this.serverProcess.stdout.on('data', (data) => {
        const output = data.toString().trim();
        if (output) {
          this.log(`[STDOUT] ${output}`);
        }
      });
    }

    if (this.serverProcess.stderr) {
      this.serverProcess.stderr.on('data', (data) => {
        const output = data.toString().trim();
        if (output) {
          this.log(`[STDERR] ${output}`);
        }
      });
    }

    // Unref to allow parent process to exit
    this.serverProcess.unref();
  }

  start() {
    if (this.checkExistingProcess()) {
      this.log('Backend server is already running');
      return;
    }

    this.startServer();
    this.log('Backend server is now running in background');
    this.log('You can close this terminal - the server will continue running');
    this.log('To stop the server, run: node server-daemon.js stop');
  }

  stop() {
    if (!fs.existsSync(PID_FILE)) {
      this.log('No PID file found - server may not be running');
      return;
    }

    try {
      const pid = parseInt(fs.readFileSync(PID_FILE, 'utf8'));
      this.log(`Stopping backend server with PID: ${pid}`);

      // Try graceful shutdown first
      try {
        process.kill(pid, 'SIGINT');
        this.log('Sent SIGINT to backend server');

        // Wait a bit for graceful shutdown
        setTimeout(() => {
          try {
            process.kill(pid, 0); // Check if still running
            this.log('Server still running, force killing');
            process.kill(pid);
          } catch (e) {
            // Process already exited
          }
        }, 10000);
      } catch (e) {
        this.log(`Error stopping process: ${e.message}`);
      }

      this.removePidFile();
      this.log('Backend server stopped');
    } catch (error) {
      this.log(`Error stopping server: ${error.message}`);
    }
  }

  status() {
    if (this.checkExistingProcess()) {
      const pid = parseInt(fs.readFileSync(PID_FILE, 'utf8'));
      this.log(`Backend server is running with PID: ${pid}`);
    } else {
      this.log('Backend server is not running');
    }
  }

  restart() {
    this.log('Restarting backend server...');
    this.stop();
    setTimeout(() => this.start(), 2000);
  }
}

// Main execution
const command = process.argv[2];
const daemon = new ServerDaemon();

switch (command) {
  case 'start':
    daemon.start();
    break;
  case 'stop':
    daemon.stop();
    break;
  case 'status':
    daemon.status();
    break;
  case 'restart':
    daemon.restart();
    break;
  default:
    console.log('Usage: node server-daemon.js [start|stop|status|restart]');
}
