import { getKitsWithChapter, getAllChapters } from "@/lib/db/queries";
import { LoanForm } from "@/components/loans/loan-form";
import { PageBand } from "@/components/ui";
import { createLoan } from "../actions";

export default async function NewLoanPage() {
  const [kits, chapters] = await Promise.all([getKitsWithChapter(), getAllChapters()]);

  return (
    <>
      <PageBand
        narrow
        back={{ href: "/loans", label: "All loans" }}
        title="Lend a kit"
        lede="Set a return date so the kit shows up as overdue if it isn't back in time."
      />
      <div className="page pt-7">
        <LoanForm kits={kits} chapters={chapters} action={createLoan} />
      </div>
    </>
  );
}
