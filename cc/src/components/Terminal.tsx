import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight, Send } from 'lucide-react';

interface CommandHistory {
  command: string;
  output: string;
  timestamp: Date;
}

const Terminal: React.FC = () => {
  const [input, setInput] = useState<string>('');
  const [commandHistory, setCommandHistory] = useState<CommandHistory[]>([]);
  const [selectedMachine, setSelectedMachine] = useState<string>('CypherTrax');
  const terminalRef = useRef<HTMLDivElement>(null);

  const machines = [
    { id: 'CypherTrax', name: 'CypherTrax', os: 'Host Machine', status: 'online' },
    { id: 'WIN-8KF3T25P', name: 'WIN-8KF3T25P', os: 'Windows 10', status: 'online' },
    { id: 'LNX-5HU8R12', name: 'LNX-5HU8R12', os: 'Ubuntu 22.04', status: 'offline' },
  ];

  // Mock responses for fake machines
  const mockResponses: Record<string, string> = {
    help: 'Available commands: help, whoami, hostname, ipconfig, sysinfo, dir, ls, ps, clear',
    whoami: 'Administrator',
    hostname: selectedMachine,
    dir: 'Directory listing...\nDocuments\nDownloads\nDesktop',
    ls: 'Documents  Downloads  Desktop',
    ps: 'PID    COMMAND\n101    explorer.exe\n202    chrome.exe\n303    agent.exe',
  };

  // Initialize welcome message
  useEffect(() => {
    if (selectedMachine === 'CypherTrax') {
      fetch("http://127.0.0.1:5000/system-info")
        .then(res => res.json())
        .then(data => {
          setCommandHistory([{
            command: '',
            output: `CypherTrax C2 Terminal v2.0
Connected to ${data.hostname}
OS: ${data.os}
Status: ${data.status}

Type a command to begin.`,
            timestamp: new Date()
          }]);
        })
        .catch(() => {
          setCommandHistory([{
            command: '',
            output: "Backend not running. Start Flask server first.",
            timestamp: new Date()
          }]);
        });
    } else {
      setCommandHistory([{
        command: '',
        output: `CypherTrax C2 Terminal v2.0
Connected to ${selectedMachine}
Type 'help' for available commands.`,
        timestamp: new Date()
      }]);
    }
  }, [selectedMachine]);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [commandHistory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const command = input.trim().toLowerCase();

    if (command === "clear") {
      setCommandHistory([]);
      setInput('');
      return;
    }

    // REAL EXECUTION for CypherTrax
    if (selectedMachine === 'CypherTrax') {
      try {
        const response = await fetch("http://127.0.0.1:5000/execute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ command })
        });

        const data = await response.json();

        setCommandHistory(prev => [...prev, {
          command,
          output: data.output,
          timestamp: new Date()
        }]);
      } catch {
        setCommandHistory(prev => [...prev, {
          command,
          output: "Error connecting to backend.",
          timestamp: new Date()
        }]);
      }
    } 
    // FAKE MACHINES
    else {
      const output = mockResponses[command] || 
        "Command executed successfully on remote host.";

      setCommandHistory(prev => [...prev, {
        command,
        output,
        timestamp: new Date()
      }]);
    }

    setInput('');
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {machines.map((machine) => (
          <div 
            key={machine.id}
            className={`cypher-card cursor-pointer transition-all duration-300 ${
              selectedMachine === machine.id ? 'border-cypher-accent' : 'hover:border-white/10'
            }`}
            onClick={() => setSelectedMachine(machine.id)}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-medium">{machine.name}</h3>
              <div className={`status-indicator ${
                machine.status === 'online' ? 'status-online' : 'status-offline'
              }`}></div>
            </div>
            <p className="text-sm text-cypher-text-muted mt-1">{machine.os}</p>
          </div>
        ))}
      </div>

      <div className="flex-1 flex flex-col">
        <div className="cypher-card flex-1 terminal-text bg-cypher-darker border-white/5 p-0 overflow-hidden flex flex-col">
          <div className="p-2 bg-cypher-dark border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-cypher-danger"></div>
              <div className="w-3 h-3 rounded-full bg-cypher-warning"></div>
              <div className="w-3 h-3 rounded-full bg-cypher-success"></div>
            </div>
            <span className="text-xs text-cypher-text-muted">
              {selectedMachine} - Terminal Session
            </span>
            <div className="w-4"></div>
          </div>

          <div 
            ref={terminalRef}
            className="flex-1 p-4 overflow-y-auto font-mono text-sm leading-relaxed"
          >
            {commandHistory.map((item, index) => (
              <div key={index} className="mb-2">
                {item.command && (
                  <div className="flex items-start">
                    <span className="text-cypher-accent mr-2">
                      <ChevronRight size={16} />
                    </span>
                    <span>{item.command}</span>
                  </div>
                )}
                <div className="whitespace-pre-wrap ml-6 text-cypher-text-muted">
                  {item.output}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="p-2 border-t border-white/5 flex items-center gap-2">
            <span className="text-cypher-accent">
              <ChevronRight size={16} />
            </span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none terminal-text text-sm"
              placeholder="Type command..."
              autoFocus
            />
            <button 
              type="submit" 
              className="p-1 rounded-md hover:bg-cypher-light text-cypher-text-muted hover:text-white transition-colors"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Terminal;