// pages/admin/Feedback360FormPage.tsx
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { 
    Save, X, Plus, Trash2, Eye, FileText, Lock,
    ChevronLeft, AlertCircle, CheckCircle, Calculator,
    ArrowRight, ArrowLeft, LayoutDashboard, Sliders,
    Settings, Sparkles
} from "lucide-react";
import {
    useCreateFeedback360FormMutation,
    useUpdateFeedback360FormMutation,
    useGetFeedback360FormByIdQuery,
} from "../../services/feedback360FormService";
import { useGetRatingScaleByTypeQuery, useGetAllRatingScalesByTypeQuery } from "../../services/ratingScaleService";
import { useGetFormulasByModuleQuery } from "../../services/formulaService";
import Toast from "../../components/Toast";

interface CriteriaItem {
    id: string;
    text: string;
}

interface RatingLevel {
    value: number;
    label: string;
}

const STEPS = [
    { id: 1, label: "Basic Info", icon: FileText },
    { id: 2, label: "Criteria", icon: LayoutDashboard },
    { id: 3, label: "Rating Scale", icon: Sliders },
    { id: 4, label: "Formula & Settings", icon: Calculator },
    { id: 5, label: "Preview", icon: Eye },
];

const Feedback360FormPage: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const isEditMode = !!id;

    const [currentStep, setCurrentStep] = useState(1);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [criteria, setCriteria] = useState<CriteriaItem[]>([
        { id: "1", text: "Communication Skills" },
        { id: "2", text: "Teamwork & Collaboration" },
        { id: "3", text: "Technical Skills" },
        { id: "4", text: "Work Quality" },
        { id: "5", text: "Accountability & Responsibility" },
        { id: "6", text: "Problem Solving" },
        { id: "7", text: "Learning & Improvement" },
        { id: "8", text: "Attitude & Professionalism" },
    ]);
    const [ratingScale, setRatingScale] = useState<RatingLevel[]>([
        { value: 1, label: "Poor" },
        { value: 2, label: "Fair" },
        { value: 3, label: "Good" },
        { value: 4, label: "Very Good" },
        { value: 5, label: "Excellent" },
    ]);
    const [includeComments, setIncludeComments] = useState(true);
    const [isEditable, setIsEditable] = useState(true);

    const [isEditableByBackend, setIsEditableByBackend] = useState(true);
    const [editBlockReason, setEditBlockReason] = useState<string | null>(null);
    
    const [createNewVersion, setCreateNewVersion] = useState(false);
    const [changeReason, setChangeReason] = useState("");
    const [selectedFormulaId, setSelectedFormulaId] = useState<number | null>(null);
    const [selectedRatingScaleId, setSelectedRatingScaleId] = useState<number | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

    const [createForm, { isLoading: isCreating }] = useCreateFeedback360FormMutation();
    const [updateForm, { isLoading: isUpdating }] = useUpdateFeedback360FormMutation();
    const { data: existingForm, isLoading: isLoadingForm } = useGetFeedback360FormByIdQuery(Number(id), { skip: !isEditMode });
    const { data: formulas } = useGetFormulasByModuleQuery("FEEDBACK_360");
    const { data: ratingScales } = useGetAllRatingScalesByTypeQuery("FEEDBACK_360");
    const { data: defaultRatingScale } = useGetRatingScaleByTypeQuery("FEEDBACK_360");

    useEffect(() => {
        if (existingForm && isEditMode) {
            setName(existingForm.name);
            setDescription(existingForm.description || "");
            try {
                const parsedCriteria = JSON.parse(existingForm.criteria);
                if (Array.isArray(parsedCriteria)) {
                    setCriteria(parsedCriteria.map((text: string, index: number) => ({ id: String(index + 1), text })));
                }
            } catch (e) { console.error("Failed to parse criteria", e); }
            try {
                const parsedScale = JSON.parse(existingForm.ratingScale || "{}");
                if (typeof parsedScale === "object") {
                    setRatingScale(Object.entries(parsedScale as Record<string, string>).map(([value, label]) => ({ value: Number(value), label })));
                }
            } catch (e) { console.error("Failed to parse rating scale", e); }
            setIncludeComments(existingForm.includeComments ?? true);
            setIsEditable(existingForm.isEditable ?? true);
            if (existingForm.formulaId) setSelectedFormulaId(existingForm.formulaId);
            if (existingForm.ratingScaleId) setSelectedRatingScaleId(existingForm.ratingScaleId);
            if (existingForm.canEdit !== undefined) {
                setIsEditableByBackend(existingForm.canEdit);
                setEditBlockReason(existingForm.editBlockReason || null);
            }
        }
    }, [existingForm, isEditMode]);

    const validateStep = (step: number): boolean => {
        const newErrors: Record<string, string> = {};
        if (step === 1 && !name.trim()) newErrors.name = "Form name is required";
        if (step === 2 && criteria.filter(c => c.text.trim()).length === 0) newErrors.criteria = "At least one criteria is required";
        if (step === 3 && ratingScale.filter(r => r.label.trim()).length < 2) newErrors.ratingScale = "At least 2 rating levels are required";
        if (step === 4) {
            if (!selectedFormulaId) newErrors.formula = "Please select a scoring formula";
            if (!selectedRatingScaleId) newErrors.ratingScaleSelect = "Please select a rating scale";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const nextStep = () => { if (validateStep(currentStep) && currentStep < 5) setCurrentStep(currentStep + 1); };
    const prevStep = () => { if (currentStep > 1) setCurrentStep(currentStep - 1); };

    const addCriteria = () => setCriteria([...criteria, { id: String(Date.now()), text: "" }]);
    const removeCriteria = (id: string) => { if (criteria.length > 1) setCriteria(criteria.filter((c) => c.id !== id)); };
    const updateCriteria = (id: string, text: string) => {
        setCriteria(criteria.map((c) => (c.id === id ? { ...c, text } : c)));
        if (errors.criteria) setErrors({ ...errors, criteria: "" });
    };

    const addRatingLevel = () => {
        const maxValue = Math.max(...ratingScale.map(r => r.value), 0);
        setRatingScale([...ratingScale, { value: maxValue + 1, label: "" }]);
    };
    const removeRatingLevel = (value: number) => { if (ratingScale.length > 2) setRatingScale(ratingScale.filter((r) => r.value !== value)); };
    const updateRatingLabel = (value: number, label: string) => {
        setRatingScale(ratingScale.map((r) => (r.value === value ? { ...r, label } : r)));
        if (errors.ratingScale) setErrors({ ...errors, ratingScale: "" });
    };

    const handleSubmit = async () => {
    // Check if form is editable by backend (for edit mode)
    if (isEditMode && !isEditableByBackend && !createNewVersion) {
        setToast({ 
            message: editBlockReason || "This form cannot be edited. Please select 'Create New Version' to save changes.", 
            type: "error" 
        });
        return;
    }

    // Check if change reason is provided when creating new version
    if (isEditMode && createNewVersion && !changeReason.trim()) {
        setToast({ 
            message: "Please provide a reason for creating this new version", 
            type: "error" 
        });
        return;
    }

    // Existing validation
    if (!validateStep(1) || !validateStep(2) || !validateStep(3) || !validateStep(4)) {
        setToast({ message: "Please complete all required fields", type: "error" });
        return;
    }

    const criteriaList = criteria.filter((c) => c.text.trim()).map((c) => c.text.trim());
    const ratingScaleObj: Record<string, string> = {};
    ratingScale.forEach((r) => { if (r.label.trim()) ratingScaleObj[String(r.value)] = r.label.trim(); });

    try {
        if (isEditMode && existingForm) {
            await updateForm({
                id: existingForm.id,
                name: name.trim(),
                description: description.trim() || undefined,
                criteria: JSON.stringify(criteriaList),
                ratingScale: Object.keys(ratingScaleObj).length > 0 ? JSON.stringify(ratingScaleObj) : undefined,
                includeComments,
                isEditable,
                createNewVersion,
                changeReason: changeReason || undefined,
                formulaId: selectedFormulaId || undefined,
                ratingScaleId: selectedRatingScaleId || undefined,
            }).unwrap();
            setToast({ message: "Form updated successfully", type: "success" });
            setTimeout(() => navigate("/360-feedback-forms"), 1500);
        } else {
            await createForm({
                name: name.trim(),
                description: description.trim() || undefined,
                criteria: JSON.stringify(criteriaList),
                ratingScale: Object.keys(ratingScaleObj).length > 0 ? JSON.stringify(ratingScaleObj) : undefined,
                includeComments,
                isEditable,
                formulaId: selectedFormulaId || undefined,
                ratingScaleId: selectedRatingScaleId || undefined,
            }).unwrap();
            setToast({ message: "Form created successfully", type: "success" });
            setTimeout(() => navigate("/360-feedback-forms"), 1500);
        }
    } catch (err: any) {
        setToast({ message: err.data?.message || "Operation failed", type: "error" });
    }
};

    const getScoreInterpretation = () => {
        const scale = selectedRatingScaleId 
            ? ratingScales?.find(s => s.id === selectedRatingScaleId) 
            : defaultRatingScale;
        if (!scale?.scaleDefinition) return [];
        try {
            const def = JSON.parse(scale.scaleDefinition);
            return def.ranges || (Array.isArray(def) ? def : []);
        } catch {
            return [];
        }
    };

    const previewCriteria = criteria.filter(c => c.text.trim()).map(c => c.text.trim());
    const previewRatingScale = ratingScale.filter(r => r.label.trim());
    const isSubmitting = isCreating || isUpdating;
    const scoreInterpretation = getScoreInterpretation();
    const scoreInterpretationLabel = selectedRatingScaleId 
        ? ratingScales?.find(s => s.id === selectedRatingScaleId)?.name 
        : "Default";

    if (isLoadingForm && isEditMode) {
        return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#044f76]"></div></div>;
    }
    // Add this component before the return statement
const EditabilityWarning = () => {
    if (!isEditMode || isEditableByBackend) return null;
    
    return (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
            <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                    <Lock className="w-4 h-4 text-amber-600" />
                </div>
            </div>
            <div className="flex-1">
                <h4 className="text-sm font-semibold text-amber-800 mb-1">Form is Locked for Editing</h4>
                <p className="text-sm text-amber-700">
                    {editBlockReason || "This form is being used in active or draft 360 feedback cycles."}
                </p>
                <div className="mt-3 flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${createNewVersion ? 'bg-green-500' : 'bg-amber-500'}`} />
                    <span className="text-xs text-amber-700">
                        {createNewVersion 
                            ? "✓ Create New Version is selected. Changes will create a new version." 
                            : "⚠️ Select 'Create New Version' below to save changes as a new version"}
                    </span>
                </div>
            </div>
        </div>
    );
};

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                    <button onClick={() => navigate("/360-feedback-forms")} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <ChevronLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#044f76] to-[#066a9e] shadow-sm">
                        <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">{isEditMode ? "Edit 360 Feedback Form" : "Create 360 Feedback Form"}</h1>
                        <p className="text-gray-500 text-sm mt-0.5">{isEditMode ? "Modify existing form" : "Design a new evaluation form"}</p>
                    </div>
                </div>

                {/* Step Progress */}
                <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-gray-200 p-1">
                    {STEPS.map((step, index) => (
                        <React.Fragment key={step.id}>
                            <button
                                onClick={() => { if (step.id < currentStep || validateStep(currentStep)) setCurrentStep(step.id); }}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all ${
                                    currentStep === step.id ? "bg-[#044f76] text-white shadow-sm" :
                                    currentStep > step.id ? "text-[#044f76] hover:bg-blue-50" : "text-gray-400"
                                }`}
                            >
                                <step.icon className="w-4 h-4" />
                                <span className="text-sm font-medium hidden sm:inline">{step.label}</span>
                            </button>
                            {index < STEPS.length - 1 && (
                                <div className={`flex-1 h-0.5 mx-2 ${currentStep > step.id ? 'bg-[#044f76]' : 'bg-gray-200'}`} />
                            )}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* Step Content */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                {/* Step 1: Basic Info */}
                {currentStep === 1 && (
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 pb-4 border-b">
                            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center"><FileText className="w-5 h-5 text-blue-600" /></div>
                            <div><h2 className="text-lg font-semibold text-gray-800">Basic Information</h2><p className="text-sm text-gray-500">Set the name and description</p></div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Form Name <span className="text-red-500">*</span></label>
                            <input type="text" value={name} onChange={(e) => { setName(e.target.value); if (errors.name) setErrors({ ...errors, name: "" }); }}
                                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all ${errors.name ? "border-red-500 bg-red-50" : "border-gray-300"}`}
                                placeholder="e.g., Annual Performance Review " />
                            {errors.name && <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1"><AlertCircle className="w-4 h-4" /> {errors.name}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all resize-none"
                                placeholder="Describe the purpose of this feedback form..." />
                        </div>
                    </div>
                )}

                {/* Step 2: Criteria */}
                {currentStep === 2 && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between pb-4 border-b">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center"><LayoutDashboard className="w-5 h-5 text-indigo-600" /></div>
                                <div><h2 className="text-lg font-semibold text-gray-800">Evaluation Criteria</h2><p className="text-sm text-gray-500">Define what aspects will be evaluated</p></div>
                            </div>
                            <button type="button" onClick={addCriteria} className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] flex items-center gap-2 transition-all shadow-sm"><Plus className="w-4 h-4" />Add Criteria</button>
                        </div>
                        <div className="space-y-3">
                            {criteria.map((item, index) => (
                                <div key={item.id} className="flex gap-3 items-start group">
                                    <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-[#044f76] to-[#066a9e] rounded-xl flex items-center justify-center text-sm font-bold text-white shadow-sm">{index + 1}</div>
                                    <div className="flex-1">
                                        <input type="text" value={item.text} onChange={(e) => updateCriteria(item.id, e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all"
                                            placeholder={`Criteria ${index + 1}`} />
                                    </div>
                                    <button type="button" onClick={() => removeCriteria(item.id)} className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100" disabled={criteria.length === 1}><Trash2 className="w-4 h-4" /></button>
                                </div>
                            ))}
                        </div>
                        {errors.criteria && <p className="text-sm text-red-500 flex items-center gap-1"><AlertCircle className="w-4 h-4" /> {errors.criteria}</p>}
                        <p className="text-sm text-gray-400">{previewCriteria.length} criteria defined</p>
                    </div>
                )}

                {/* Step 3: Rating Scale */}
                {currentStep === 3 && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between pb-4 border-b">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center"><Sliders className="w-5 h-5 text-amber-600" /></div>
                                <div><h2 className="text-lg font-semibold text-gray-800">Rating Scale</h2><p className="text-sm text-gray-500">Define the rating levels</p></div>
                            </div>
                            <button type="button" onClick={addRatingLevel} className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] flex items-center gap-2 transition-all shadow-sm"><Plus className="w-4 h-4" />Add Rating</button>
                        </div>
                        <div className="space-y-3">
                            {ratingScale.map((rating, index) => (
                                <div key={rating.value} className="flex gap-3 items-center group">
                                    <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold shadow-sm ${index === 0 ? 'bg-red-100 text-red-600' : index === ratingScale.length - 1 ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}>{rating.value}</div>
                                    <div className="flex-1">
                                        <input type="text" value={rating.label} onChange={(e) => updateRatingLabel(rating.value, e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all"
                                            placeholder={`Label for rating ${rating.value}`} />
                                    </div>
                                    <button type="button" onClick={() => removeRatingLevel(rating.value)} className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100" disabled={ratingScale.length <= 2}><Trash2 className="w-4 h-4" /></button>
                                </div>
                            ))}
                        </div>
                        {errors.ratingScale && <p className="text-sm text-red-500 flex items-center gap-1"><AlertCircle className="w-4 h-4" /> {errors.ratingScale}</p>}
                        <div className="bg-gray-50 rounded-xl p-4">
                            <h4 className="text-sm font-medium text-gray-600 mb-3">Rating Scale Preview</h4>
                            <div className="flex gap-2 flex-wrap">
                                {previewRatingScale.map((r, i) => (
                                    <div key={r.value} className={`px-3 py-1.5 rounded-full text-sm font-medium ${i === 0 ? 'bg-red-100 text-red-700' : i === previewRatingScale.length - 1 ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'}`}>{r.value} - {r.label}</div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 4: Formula & Settings */}
                {currentStep === 4 && (
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 pb-4 border-b">
                            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center"><Calculator className="w-5 h-5 text-purple-600" /></div>
                            <div><h2 className="text-lg font-semibold text-gray-800">Formula & Settings</h2><p className="text-sm text-gray-500">Configure scoring formula and form options</p></div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Scoring Formula <span className="text-red-500">*</span></label>
                            <select value={selectedFormulaId || ""} onChange={(e) => { setSelectedFormulaId(e.target.value ? Number(e.target.value) : null); if (errors.formula) setErrors({ ...errors, formula: "" }); }}
                                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all ${errors.formula ? "border-red-500 bg-red-50" : "border-gray-300"}`}>
                                <option value="">Select a formula</option>
                                {formulas?.map((f) => (<option key={f.id} value={f.id}>{f.name} {f.isActive ? '(Active)' : ''} {f.isDefault ? '(Default)' : ''}</option>))}
                            </select>
                            {selectedFormulaId && (
                                <div className="mt-3 p-4 bg-purple-50 rounded-xl border border-purple-200">
                                    <p className="text-sm font-medium text-purple-800 flex items-center gap-2"><Sparkles className="w-4 h-4" />Selected Formula:</p>
                                    <p className="text-sm text-purple-600 mt-1 font-mono">{formulas?.find(f => f.id === selectedFormulaId)?.formula || "Loading..."}</p>
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Rating Scale (Score Interpretation) <span className="text-red-500">*</span></label>
                            <select 
                                value={selectedRatingScaleId || ""} 
                                onChange={(e) => { setSelectedRatingScaleId(e.target.value ? Number(e.target.value) : null); if (errors.ratingScaleSelect) setErrors({ ...errors, ratingScaleSelect: "" }); }}
                                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all ${errors.ratingScaleSelect ? "border-red-500 bg-red-50" : "border-gray-300"}`}
                            >
                                <option value="">Select a rating scale</option>
                                {ratingScales?.filter(s => s.type === 'FEEDBACK_360').map((s) => (
                                    <option key={s.id} value={s.id}>{s.name} {s.isDefault ? '(Default)' : ''}</option>
                                ))}
                            </select>
                            {selectedRatingScaleId && (
                                <div className="mt-3 p-4 bg-blue-50 rounded-xl border border-blue-200">
                                    <p className="text-sm font-medium text-blue-800 flex items-center gap-2">
                                        <Sparkles className="w-4 h-4" />Selected: {ratingScales?.find(s => s.id === selectedRatingScaleId)?.name}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="space-y-4 pt-4">
                            <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2"><Settings className="w-4 h-4" />Form Settings</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer">
                                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${includeComments ? 'bg-[#044f76] border-[#044f76]' : 'border-gray-300'}`}>
                                        {includeComments && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                                    </div>
                                    <div><p className="text-sm font-medium text-gray-700">Include Comments</p><p className="text-xs text-gray-500">Allow evaluators to add comments</p></div>
                                    <input type="checkbox" checked={includeComments} onChange={(e) => setIncludeComments(e.target.checked)} className="hidden" />
                                </label>
                                <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer">
                                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${isEditable ? 'bg-[#044f76] border-[#044f76]' : 'border-gray-300'}`}>
                                        {isEditable && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                                    </div>
                                    <div><p className="text-sm font-medium text-gray-700">Allow Editing</p><p className="text-xs text-gray-500">Form can be modified after creation</p></div>
                                    <input type="checkbox" checked={isEditable} onChange={(e) => setIsEditable(e.target.checked)} className="hidden" />
                                </label>
                            </div>
                        </div>

                        {isEditMode && (
    <div className={`border-t pt-4 mt-4 ${!isEditableByBackend ? 'bg-amber-50/30 rounded-xl' : ''}`}>
        <div className={`p-4 rounded-xl transition-all ${
            !isEditableByBackend 
                ? 'bg-amber-50 border border-amber-200' 
                : 'bg-gray-50 border border-gray-200'
        }`}>
            <label className="flex items-center gap-3 cursor-pointer">
                <div 
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                        createNewVersion 
                            ? 'bg-[#044f76] border-[#044f76]' 
                            : !isEditableByBackend 
                                ? 'border-amber-400 bg-amber-100' 
                                : 'border-gray-300'
                    }`}
                >
                    {createNewVersion && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                </div>
                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-700">Create New Version</p>
                        {!isEditableByBackend && (
                            <span className="text-xs bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full">
                                Required
                            </span>
                        )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                        {!isEditableByBackend 
                            ? "This form is being used in cycles. You must create a new version to save changes."
                            : "Optional: Create a new version when making significant changes"}
                    </p>
                </div>
                <input 
                    type="checkbox" 
                    checked={createNewVersion} 
                    onChange={(e) => setCreateNewVersion(e.target.checked)} 
                    className="hidden" 
                />
            </label>
            
            {createNewVersion && (
                <div className="mt-4 ml-8">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Change Reason {!isEditableByBackend && <span className="text-red-500">*</span>}
                    </label>
                    <textarea 
                        value={changeReason} 
                        onChange={(e) => setChangeReason(e.target.value)} 
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all resize-none"
                        placeholder="Describe what changed in this version..." 
                    />
                    {createNewVersion && !isEditableByBackend && !changeReason.trim() && (
                        <p className="mt-1 text-xs text-amber-600 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> Change reason is required when creating a new version for a locked form
                        </p>
                    )}
                </div>
            )}
        </div>
    </div>
)}
                    </div>
                )}

                {/* Step 5: Preview */}
                {currentStep === 5 && (
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 pb-4 border-b">
                            <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center"><Eye className="w-5 h-5 text-teal-600" /></div>
                            <div><h2 className="text-lg font-semibold text-gray-800">Review & Confirm</h2><p className="text-sm text-gray-500">Review your form before saving</p></div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="border rounded-xl p-4">
                                <h4 className="text-sm font-semibold text-gray-700 mb-3">Basic Info</h4>
                                <p className="text-sm"><span className="text-gray-500">Name:</span> {name || "(not set)"}</p>
                                <p className="text-sm mt-1"><span className="text-gray-500">Description:</span> {description || "(none)"}</p>
                                <p className="text-sm mt-1"><span className="text-gray-500">Formula:</span>{" "}{selectedFormulaId ? <span className="text-[#044f76] font-medium">{formulas?.find(f => f.id === selectedFormulaId)?.name}</span> : <span className="text-gray-400">Default</span>}</p>
                                <p className="text-sm mt-1"><span className="text-gray-500">Rating Scale:</span>{" "}{selectedRatingScaleId ? <span className="text-[#044f76] font-medium">{ratingScales?.find(s => s.id === selectedRatingScaleId)?.name}</span> : <span className="text-gray-400">Default</span>}</p>
                            </div>
                            <div className="border rounded-xl p-4">
                                <h4 className="text-sm font-semibold text-gray-700 mb-3">Settings</h4>
                                <p className="text-sm">Comments: {includeComments ? '✅ Enabled' : '❌ Disabled'}</p>
                                <p className="text-sm mt-1">Editable: {isEditable ? '✅ Yes' : '❌ No'}</p>
                                <p className="text-sm mt-1">Criteria: {previewCriteria.length} items</p>
                                <p className="text-sm mt-1">Rating Levels: {previewRatingScale.length}</p>
                            </div>
                        </div>

                        {selectedFormulaId && (
                            <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                                <h4 className="text-sm font-semibold text-purple-800 mb-2 flex items-center gap-2"><Calculator className="w-4 h-4" />Selected Formula: {formulas?.find(f => f.id === selectedFormulaId)?.name}</h4>
                                <p className="text-sm text-purple-700 font-mono bg-white rounded-lg p-3">{formulas?.find(f => f.id === selectedFormulaId)?.formula || "Loading..."}</p>
                            </div>
                        )}

                        <div>
                            <h4 className="text-sm font-semibold text-gray-700 mb-3">Criteria ({previewCriteria.length})</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {previewCriteria.map((c, i) => (
                                    <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                        <span className="w-7 h-7 bg-[#044f76] text-white rounded-lg flex items-center justify-center text-xs font-bold">{i + 1}</span>
                                        <span className="text-sm text-gray-700">{c}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-semibold text-gray-700 mb-3">Rating Scale</h4>
                            <div className="flex gap-2 flex-wrap">
                                {previewRatingScale.map((r, i) => (
                                    <div key={r.value} className={`px-4 py-2 rounded-full text-sm font-medium ${i === 0 ? 'bg-red-100 text-red-700' : i === previewRatingScale.length - 1 ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'}`}>{r.value} = {r.label}</div>
                                ))}
                            </div>
                        </div>

                        {scoreInterpretation.length > 0 && (
                            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                                <h4 className="text-sm font-semibold text-blue-800 mb-3 flex items-center gap-2"><Sliders className="w-4 h-4" />Score Interpretation ({scoreInterpretationLabel})</h4>
                                <div className="space-y-2">
                                    {scoreInterpretation.map((range: any, idx: number) => (
                                        <div key={idx} className="flex items-center gap-3 text-sm bg-white rounded-lg p-2.5">
                                            <div className={`w-2.5 h-2.5 rounded-full ${(range.min ?? 0) >= 86 ? 'bg-green-500' : (range.min ?? 0) >= 71 ? 'bg-blue-500' : (range.min ?? 0) >= 60 ? 'bg-yellow-500' : (range.min ?? 0) >= 40 ? 'bg-orange-500' : 'bg-red-500'}`} />
                                            {range.min !== undefined && range.max !== undefined ? (
                                                <span className="w-20 font-medium text-gray-700">{range.min}-{range.max}%</span>
                                            ) : (<span className="w-20 font-medium text-gray-700">{range.rating}</span>)}
                                            <span className="text-gray-600">{range.label}</span>
                                            {range.recommendation && (<span className="text-gray-400 text-xs ml-auto">→ {range.recommendation}</span>)}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Navigation */}
                <div className="flex justify-between mt-8 pt-6 border-t">
                    <button onClick={prevStep} disabled={currentStep === 1} className="px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 disabled:opacity-50 flex items-center gap-2"><ArrowLeft className="w-4 h-4" />Previous</button>
                    <div className="flex gap-3">
                        <button onClick={() => navigate("/360-feedback-forms")} className="px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50">Cancel</button>
                        {currentStep < 5 ? (
    <button onClick={nextStep} className="px-4 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033d5a] flex items-center gap-2 shadow-sm">
        Next<ArrowRight className="w-4 h-4" />
    </button>
) : (
    <button 
        onClick={handleSubmit} 
        disabled={isSubmitting || (isEditMode && !isEditableByBackend && !createNewVersion)}
        className={`px-6 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition-all ${
            isEditMode && !isEditableByBackend && !createNewVersion
                ? 'bg-gray-400 cursor-not-allowed'
                : isEditMode && !isEditableByBackend && createNewVersion
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-green-600 hover:bg-green-700'
        } text-white`}
        title={isEditMode && !isEditableByBackend && !createNewVersion ? "Please select 'Create New Version' to save changes" : ""}
    >
        {isSubmitting && <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />}
        <Save className="w-4 h-4" />
        {isEditMode && !isEditableByBackend && createNewVersion 
            ? "Save as New Version" 
            : isEditMode ? "Save Changes" : "Create Form"}
    </button>
)}
                    </div>
                </div>
            </div>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default Feedback360FormPage;