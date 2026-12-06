const Loader = () => {
  return (
    <div className="flex justify-center items-center h-full w-full py-12">
      <div
        className="w-8 h-8 rounded-full border-2 border-[var(--border-strong)] border-t-[var(--accent)] animate-spin"
      />
    </div>
  );
};

export default Loader;