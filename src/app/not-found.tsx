import Link from "next/link";

const NotFound = () => {
  return (
    <div className="flex flex-col gap-3 items-center justify-center h-screen">
      <h1 className="text-4xl font-bold">404 Not Found!!!</h1>
      <Link href={"/"}>Go To Home</Link>
    </div>
  );
};

export default NotFound;
