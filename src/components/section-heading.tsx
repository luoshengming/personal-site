type Props = {
  title: string;
  description?: string;
  as?: "h1" | "h2";
};

export function SectionHeading({
  title,
  description,
  as: Heading = "h2",
}: Props) {
  return (
    <div>
      <Heading
        className={
          Heading === "h1"
            ? "font-serif font-semibold tracking-tight text-4xl sm:text-5xl"
            : "font-serif font-semibold tracking-tight text-2xl sm:text-3xl"
        }
      >
        {title}
      </Heading>
      {description ? (
        <p className="mt-3 max-w-2xl text-pretty leading-7 text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}
