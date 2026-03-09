import Combat from './components/Combat';

export default function App() {
  return (
    <main className="w-screen h-screen bg-terminal-dark flex items-center justify-center p-0 md:p-4">
      <div className="w-full h-full max-w-5xl max-h-[800px] terminal-border bg-black relative shadow-2xl shadow-terminal-green/20">
        <Combat />
      </div>
    </main>
  );
}
