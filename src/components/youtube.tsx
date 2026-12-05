export default function YouTube({ id, start }: { id: string; start?: string | number }) {
  return (
    <div className="aspect-video w-full my-6">
      <iframe
        className="w-full h-full rounded"
        src={`https://www.youtube-nocookie.com/embed/${id}${start ? `?start=${Number(start)}` : ""}`}
        title="YouTube video"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    </div>
  );
}
