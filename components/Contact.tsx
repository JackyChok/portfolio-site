import { site } from "@/content/site";
import "@/styles/contact.css";

export default function Contact() {
  return (
    <section className="block" id="contact">
      <h2>{site.contact.heading}</h2>
      <p className="lede">{site.contact.lede}</p>
      <p className="reach">
        <a className="btn solid" href={site.linkedin}>
          {site.contact.linkedinButton}
        </a>
        <a className="btn ghost" href={site.github}>
          {site.contact.githubButton}
        </a>
      </p>
    </section>
  );
}
