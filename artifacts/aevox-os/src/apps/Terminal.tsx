import { useState, useRef, useEffect } from 'react';
import { useListFiles, useCreateFile, useUpdateFile, useDeleteFile, getListFilesQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

export const TerminalApp = () => {
  const { data: files = [] } = useListFiles({ query: { queryKey: getListFilesQueryKey() } });
  const createFile = useCreateFile();
  const updateFile = useUpdateFile();
  const deleteFile = useDeleteFile();
  const queryClient = useQueryClient();

  const [history, setHistory] = useState<{ type: 'input' | 'output', content: string }[]>([
    { type: 'output', content: 'Aevox OS Terminal v1.0.0' },
    { type: 'output', content: 'Type "help" for a list of commands.' }
  ]);
  const [input, setInput] = useState('');
  const [currentPath, setCurrentPath] = useState<number[]>([]); // array of parentIds

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const getCurrentFolderId = () => currentPath.length > 0 ? currentPath[currentPath.length - 1] : null;

  const getPathString = () => {
    let str = '~';
    for (const id of currentPath) {
      const node = files.find(f => f.id === id);
      if (node) str += `/${node.name}`;
    }
    return str;
  };

  const resolvePath = (pathArg: string): number | null | undefined => {
    // Returns: folderId, null (root), or undefined (not found/error)
    if (pathArg === '~' || pathArg === '/') return null;
    if (pathArg === '.') return getCurrentFolderId();
    
    let parts = pathArg.split('/').filter(Boolean);
    let targetFolderId = pathArg.startsWith('/') ? null : getCurrentFolderId();

    for (const part of parts) {
      if (part === '..') {
        if (targetFolderId === null) continue; // Already at root
        const node = files.find(f => f.id === targetFolderId);
        targetFolderId = node?.parentId || null;
      } else if (part !== '.') {
        const nextNode = files.find(f => f.parentId === targetFolderId && f.name === part && f.type === 'folder');
        if (!nextNode) return undefined;
        targetFolderId = nextNode.id;
      }
    }
    return targetFolderId;
  };

  const handleCommand = async (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    setHistory(h => [...h, { type: 'input', content: `${getPathString()} $ ${trimmed}` }]);
    
    const [command, ...args] = trimmed.split(' ');
    
    // Command parser
    try {
      switch (command) {
        case 'clear':
          setHistory([]);
          break;
          
        case 'help':
          setHistory(h => [...h, { type: 'output', content: 'Commands: ls, cd, pwd, cat, mkdir, touch, rm, echo, clear, help' }]);
          break;
          
        case 'pwd':
          setHistory(h => [...h, { type: 'output', content: getPathString() }]);
          break;
          
        case 'ls': {
          const targetId = getCurrentFolderId();
          const nodes = files.filter(f => f.parentId === targetId);
          if (nodes.length === 0) break;
          
          const output = nodes.map(n => n.type === 'folder' ? `${n.name}/` : n.name).join('  ');
          setHistory(h => [...h, { type: 'output', content: output }]);
          break;
        }
        
        case 'cd': {
          const dir = args[0] || '~';
          const newId = resolvePath(dir);
          if (newId === undefined) {
            setHistory(h => [...h, { type: 'output', content: `cd: ${dir}: No such directory` }]);
          } else {
            // Rebuild path array for state
            let newPath: number[] = [];
            let curr = newId;
            while (curr !== null) {
              const node = files.find(f => f.id === curr);
              if (node) {
                newPath.unshift(node.id);
                curr = node.parentId;
              } else {
                break;
              }
            }
            setCurrentPath(newPath);
          }
          break;
        }
        
        case 'mkdir': {
          const name = args[0];
          if (!name) { setHistory(h => [...h, { type: 'output', content: `mkdir: missing operand` }]); break; }
          
          const targetId = getCurrentFolderId();
          if (files.some(f => f.parentId === targetId && f.name === name)) {
            setHistory(h => [...h, { type: 'output', content: `mkdir: ${name}: File exists` }]);
            break;
          }
          
          await createFile.mutateAsync({
            data: { name, type: 'folder', parentId: targetId }
          });
          queryClient.invalidateQueries({ queryKey: getListFilesQueryKey() });
          break;
        }
        
        case 'touch': {
          const name = args[0];
          if (!name) { setHistory(h => [...h, { type: 'output', content: `touch: missing operand` }]); break; }
          
          const targetId = getCurrentFolderId();
          if (!files.some(f => f.parentId === targetId && f.name === name)) {
            await createFile.mutateAsync({
              data: { name, type: 'file', parentId: targetId, content: '' }
            });
            queryClient.invalidateQueries({ queryKey: getListFilesQueryKey() });
          }
          break;
        }
        
        case 'cat': {
          const name = args[0];
          if (!name) { setHistory(h => [...h, { type: 'output', content: `cat: missing operand` }]); break; }
          
          const targetId = getCurrentFolderId();
          const file = files.find(f => f.parentId === targetId && f.name === name);
          
          if (!file) {
            setHistory(h => [...h, { type: 'output', content: `cat: ${name}: No such file` }]);
          } else if (file.type === 'folder') {
            setHistory(h => [...h, { type: 'output', content: `cat: ${name}: Is a directory` }]);
          } else {
            setHistory(h => [...h, { type: 'output', content: file.content || '' }]);
          }
          break;
        }
        
        case 'rm': {
          const name = args[0];
          if (!name) { setHistory(h => [...h, { type: 'output', content: `rm: missing operand` }]); break; }
          
          const targetId = getCurrentFolderId();
          const file = files.find(f => f.parentId === targetId && f.name === name);
          
          if (!file) {
            setHistory(h => [...h, { type: 'output', content: `rm: ${name}: No such file or directory` }]);
          } else {
            await deleteFile.mutateAsync({ id: file.id });
            queryClient.invalidateQueries({ queryKey: getListFilesQueryKey() });
          }
          break;
        }
        
        case 'echo': {
          // Handle simple redirect: echo "hello" > file.txt
          const redirectIdx = args.findIndex(a => a === '>' || a === '>>');
          
          if (redirectIdx !== -1) {
            const op = args[redirectIdx];
            const fileName = args[redirectIdx + 1];
            
            // Reconstruct text, handling quotes simply
            let text = args.slice(0, redirectIdx).join(' ');
            if (text.startsWith('"') && text.endsWith('"')) text = text.slice(1, -1);
            if (text.startsWith("'") && text.endsWith("'")) text = text.slice(1, -1);
            
            if (!fileName) {
              setHistory(h => [...h, { type: 'output', content: `parse error near \`\n'` }]);
              break;
            }
            
            const targetId = getCurrentFolderId();
            let file = files.find(f => f.parentId === targetId && f.name === fileName);
            
            if (file && file.type === 'folder') {
               setHistory(h => [...h, { type: 'output', content: `bash: ${fileName}: Is a directory` }]);
               break;
            }
            
            const newContent = op === '>>' && file ? `${file.content || ''}\n${text}` : text;
            
            if (file) {
              await updateFile.mutateAsync({ id: file.id, data: { content: newContent } });
            } else {
              await createFile.mutateAsync({ data: { name: fileName, type: 'file', parentId: targetId, content: newContent } });
            }
            queryClient.invalidateQueries({ queryKey: getListFilesQueryKey() });
          } else {
            // normal echo
            let text = args.join(' ');
            if (text.startsWith('"') && text.endsWith('"')) text = text.slice(1, -1);
            if (text.startsWith("'") && text.endsWith("'")) text = text.slice(1, -1);
            setHistory(h => [...h, { type: 'output', content: text }]);
          }
          break;
        }
        
        default:
          setHistory(h => [...h, { type: 'output', content: `bash: ${command}: command not found` }]);
      }
    } catch (err: any) {
      setHistory(h => [...h, { type: 'output', content: `error: ${err.message}` }]);
    }
  };

  return (
    <div 
      className="h-full bg-[rgba(30,30,30,0.95)] backdrop-blur-md p-2 font-mono text-[13px] text-green-400 overflow-y-auto flex flex-col"
      onClick={() => document.getElementById('terminal-input')?.focus()}
    >
      <div className="flex-1">
        {history.map((line, i) => (
          <div key={i} className="whitespace-pre-wrap break-all mb-1">
            {line.type === 'input' ? (
              <span className="text-white font-medium">{line.content}</span>
            ) : (
              <span className="opacity-90">{line.content}</span>
            )}
          </div>
        ))}
        
        <form 
          className="flex items-center gap-2 text-white font-medium mt-1"
          onSubmit={(e) => {
            e.preventDefault();
            handleCommand(input);
            setInput('');
          }}
        >
          <span>{getPathString()} $</span>
          <input
            id="terminal-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-transparent outline-none text-white border-none focus:ring-0 p-0"
            autoComplete="off"
            spellCheck="false"
            autoFocus
          />
        </form>
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
