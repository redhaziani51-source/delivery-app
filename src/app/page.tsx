export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4">
      <h1 className="text-3xl font-black mb-4">Delivery App</h1>
      <a href="/driver" className="px-6 py-3 bg-blue-600 rounded-xl font-bold">
        Open Uber Driver Dashboard ❯
      </a>
    </div>
  );
}

