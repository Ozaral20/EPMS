import { AlertCircle, Calculator, CheckCircle, Loader2 } from "lucide-react";
import type { ChangeEvent } from "react";
import { useGetAvailableFormulasQuery } from "../features/appraisal/appraisalApi";
import type { FormulaConfigDTO } from "../features/appraisal/appraisalTypes";

interface FormulaSelectorProps {
  value?: number;
  onChange: (formulaId: number | undefined) => void;
  disabled?: boolean;
}

const FormulaSelector = ({
  value,
  onChange,
  disabled = false,
}: FormulaSelectorProps) => {
  const {
    data: formulas = [],
    isLoading,
    isError,
    refetch,
  } = useGetAvailableFormulasQuery();

  const selectedFormula = formulas.find((formula) => formula.id === value);
  const variableKeys = selectedFormula?.variables
    ? Object.keys(selectedFormula.variables)
    : [];

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextValue = event.target.value;
    onChange(nextValue ? Number(nextValue) : undefined);
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading formulas...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
        <div className="flex items-center gap-2 text-sm text-red-700">
          <AlertCircle className="h-4 w-4" />
          Unable to load formulas.
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-2 text-sm font-medium text-red-700 hover:text-red-800"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Calculation Formula
      </label>

      <div className="relative">
        <Calculator className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <select
          value={value ?? ""}
          onChange={handleChange}
          disabled={disabled || formulas.length === 0}
          className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-700 focus:border-[#044f76] focus:outline-none focus:ring-2 focus:ring-[#044f76]/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
        >
          <option value="">Use default appraisal formula</option>
          {formulas.map((formula: FormulaConfigDTO) => (
            <option key={formula.id} value={formula.id}>
              {formula.name}
              {formula.isActive ? " (Active)" : ""}
              {formula.isDefault ? " (Default)" : ""}
            </option>
          ))}
        </select>
      </div>

      {formulas.length === 0 && (
        <p className="text-xs text-gray-500">
          No appraisal formulas are available yet.
        </p>
      )}

      {selectedFormula && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm">
          <div className="flex items-center gap-2 font-medium text-green-700">
            <CheckCircle className="h-4 w-4" />
            {selectedFormula.name}
          </div>

          {selectedFormula.description && (
            <p className="mt-1 text-xs text-green-700">
              {selectedFormula.description}
            </p>
          )}

          <code className="mt-2 block rounded bg-white/80 px-2 py-1 font-mono text-xs text-gray-700">
            {selectedFormula.formula}
          </code>

          {variableKeys.length > 0 && (
            <div className="mt-2">
              <p className="mb-1 text-xs font-medium text-green-700">
                Variables
              </p>
              <div className="flex flex-wrap gap-1">
                {variableKeys.map((key) => (
                  <span
                    key={key}
                    className="rounded bg-gray-200 px-1.5 py-0.5 text-xs"
                  >
                    {key}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FormulaSelector;
