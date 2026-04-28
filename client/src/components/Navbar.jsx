const Navbar = () => {
  return (
    <div className="flex justify-between items-center p-4 bg-gray-900 text-white shadow-lg">
      <h1 className="text-xl font-bold text-blue-400">NeuroMeet AI</h1>
      <button className="bg-blue-500 px-4 py-2 rounded-lg hover:bg-blue-600 transition">
        Login
      </button>
    </div>
  );
};

export default Navbar;