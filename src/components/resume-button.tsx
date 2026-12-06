'use client';
const ResumeButton = () => {
  const handleClick = () => {
    window.open('/resume.pdf');
  };

  return (
   <button className="font-mono text-xs px-3 py-1 border rounded-full hover:text-accent" onClick={handleClick}>
    resume
    </button>
  );
}
export default ResumeButton;