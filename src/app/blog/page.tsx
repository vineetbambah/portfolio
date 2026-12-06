import { redirect } from "next/navigation";
import { HOME } from "@/lib/cms";

// blog.vineetbambah.com/ has no index of its own: the list lives on the homepage.
export default function BlogIndex() {
  redirect(HOME);
}
