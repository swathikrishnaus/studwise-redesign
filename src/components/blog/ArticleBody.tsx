import Image from "next/image";
import Link from "next/link";
import { PortableText } from "next-sanity";
import type { PortableTextComponents } from "next-sanity";
import { headingIds } from "@/data/blog";
import type { BodyImage, BodyItem } from "@/data/blog";

/** An article written in the CMS. Headings get ids for the table of
    contents; links to other pages on this site stay in the tab, links
    elsewhere open a new one. */
export default function ArticleBody({ body }: { body: BodyItem[] }) {
  const ids = headingIds(body);

  const components: PortableTextComponents = {
    block: {
      h2: ({ children, value }) => <h2 id={ids.get(value._key!)}>{children}</h2>,
      h3: ({ children, value }) => <h3 id={ids.get(value._key!)}>{children}</h3>,
      h4: ({ children, value }) => <h4 id={ids.get(value._key!)}>{children}</h4>,
    },
    marks: {
      link: ({ children, value }) => {
        const href: string = value?.href ?? "";
        if (href.startsWith("/")) return <Link href={href}>{children}</Link>;
        const external = /^https?:\/\//.test(href);
        return (
          <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })}>
            {children}
          </a>
        );
      },
    },
    types: {
      image: ({ value }: { value: BodyImage }) =>
        value.url ? (
          <figure className="my-8">
            <Image
              src={value.url}
              alt={value.alt ?? ""}
              width={value.width}
              height={value.height}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="w-full h-auto rounded-2xl"
            />
            {value.caption && <figcaption className="mt-2 text-sm text-slate-500">{value.caption}</figcaption>}
          </figure>
        ) : null,
    },
  };

  return (
    <div className="article-prose">
      <PortableText value={body} components={components} />
    </div>
  );
}
