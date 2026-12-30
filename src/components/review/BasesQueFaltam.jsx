import { Fragment } from "react";
import { Link } from "react-router-dom";

export default function BasesQueFaltam({ bases, enderecoDaBase }) {
  if (bases.length === 0) return null;
  return (
    <p className="break-words text-sm text-tinta-fraca">
      Builds on:{" "}
      {bases.map((base, indice) => (
        <Fragment key={base.id}>
          {indice > 0 && ", "}
          <Link
            to={enderecoDaBase(base)}
            lang="pt-BR"
            className="inline-block rounded py-2.5 font-medium text-tinta underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta"
          >
            {base.tema}
          </Link>
        </Fragment>
      ))}
    </p>
  );
}
