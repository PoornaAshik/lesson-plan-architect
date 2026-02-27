import React, { useState } from 'react';
import { BookOpen, GraduationCap, Clock, Layers, Globe, Send, Sparkles } from 'lucide-react';

interface LessonFormProps {
  onSubmit: (data: any) => Promise<void>;
  isLoading: boolean;
}

const LessonForm: React.FC<LessonFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    grade: '',
    topic: '',
    style: 'Lecture',
    difficulty: 'Medium',
    duration: 40,
    model_choice: 'Gemini',
    generate_images: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'duration' ? parseInt(value) || 0 : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Grade */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <GraduationCap size={16} className="text-indigo-500" />
            Grade Level
          </label>
          <select
            name="grade"
            value={formData.grade}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none bg-white"
            required
          >
            <option value="">Select Grade</option>
            <option value="1">Grade 1</option>
            <option value="2">Grade 2</option>
            <option value="3">Grade 3</option>
            <option value="4">Grade 4</option>
            <option value="5">Grade 5</option>
            <option value="6">Grade 6</option>
            <option value="7">Grade 7</option>
            <option value="8">Grade 8</option>
            <option value="9">Grade 9</option>
            <option value="10">Grade 10</option>
            <option value="11">Grade 11</option>
            <option value="12">Grade 12</option>
          </select>
        </div>

        {/* Topic */}
        <div className="md:col-span-2 space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Layers size={16} className="text-indigo-500" />
            Topic
          </label>
          <input
            type="text"
            name="topic"
            value={formData.topic}
            onChange={handleChange}
            placeholder="e.g. The Water Cycle"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
            required
          />
        </div>

        {/* Duration */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Clock size={16} className="text-indigo-500" />
            Duration (minutes)
          </label>
          <select
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none bg-white"
            required
          >
            <option value="30">30 minutes</option>
            <option value="40">40 minutes (Default)</option>
            <option value="45">45 minutes</option>
            <option value="60">60 minutes</option>
            <option value="90">90 minutes</option>
            <option value="120">120 minutes</option>
          </select>
        </div>

        {/* Teaching Style */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <BookOpen size={16} className="text-indigo-500" />
            Teaching Style
          </label>
          <select
            name="style"
            value={formData.style}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none bg-white"
          >
            <option value="Lecture">Lecture</option>
            <option value="Inquiry-Based">Inquiry-Based</option>
            <option value="Project-Based">Project-Based</option>
            <option value="Flipped Classroom">Flipped Classroom</option>
            <option value="Collaborative Learning">Collaborative Learning</option>
            <option value="Socratic Method">Socratic Method</option>
          </select>
        </div>

        {/* Difficulty */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Layers size={16} className="text-indigo-500" />
            Difficulty
          </label>
          <select
            name="difficulty"
            value={formData.difficulty}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none bg-white"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        {/* AI Model Choice */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Sparkles size={16} className="text-indigo-500" />
            AI Model
          </label>
          <select
            name="model_choice"
            value={formData.model_choice}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none bg-white"
          >
            <option value="Gemini">Google Gemini (Fast & Accurate)</option>
            <option value="Hugging Face">Hugging Face (Open Source)</option>
          </select>
        </div>

        {/* Generate Images Checkbox */}
        <div className="md:col-span-2 space-y-2">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="generate_images"
              checked={formData.generate_images}
              onChange={(e) => setFormData(prev => ({ ...prev, generate_images: e.target.checked }))}
              className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            />
            <span className="text-sm font-semibold text-slate-700">
              🖼️ Generate Educational Images (3 AI-powered images)
            </span>
          </label>
          <p className="text-xs text-slate-500 ml-8">
            {formData.model_choice === 'Gemini' 
              ? 'Uses Gemini Imagen for high-quality educational illustrations' 
              : 'Uses Stable Diffusion for creative visual aids'}
          </p>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className={`w-full py-4 px-6 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all shadow-lg ${
          isLoading
            ? 'bg-slate-400 cursor-not-allowed'
            : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] hover:shadow-indigo-200'
        }`}
      >
        {isLoading ? (
          'Architecting...'
        ) : (
          <>
            <Send size={18} />
            Generate Lesson Plan
          </>
        )}
      </button>
    </form>
  );
};

export default LessonForm;
