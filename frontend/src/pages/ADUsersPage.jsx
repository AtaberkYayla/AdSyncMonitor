import { useState } from "react";
import FilterBar from "../components/filters/FilterBar";
import ResultsPreviewTable from "../components/results/ResultsPreviewTable";
import { getADUsers } from "../api/adusers";

export default function ADUsersPage() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSearch(filters) {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getADUsers(filters);
      setResult(data);
    } catch (err) {
      setError(err.message);
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="aduser-page">
      <h1>AD Users</h1>

      <FilterBar onSearch={handleSearch} />

      {isLoading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      {result && (
        <div className="aduser-page__results">
          <p>
            <strong>{result.totalCount}</strong> record(s) found
            (page {result.page} of {result.totalPages})
          </p>
          <ResultsPreviewTable items={result.items} />
        </div>
      )}
    </div>
  );
}