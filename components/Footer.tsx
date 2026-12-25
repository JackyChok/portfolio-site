import { site } from "@/content/site";

export default function Footer() {
  return (
    <footer>
      <p>{site.footer.note.replace("{year}", String(new Date().getFullYear()))}</p>
      <nav aria-label={site.footer.navLabel}>
        <a href={site.linkedin}>{site.footer.linkedinLabel}</a>
        <a href={site.github}>{site.footer.githubLabel}</a>
      </nav>
    </footer>
  );
}
