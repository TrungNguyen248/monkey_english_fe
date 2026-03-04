import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  FileText,
  HelpCircle,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Save,
  X,
  Layers,
} from "lucide-react";
import { toast } from "react-toastify";
import axiosClient from "../../services/axiosClient";

const AdminLessonContent = () => {
  const { lessonId } = useParams();
  const navigate = useNavigate();

  const [lesson, setLesson] = useState(null);
  const [activeTab, setActiveTab] = useState("vocab"); // vocab | grammar | quiz
  const [loading, setLoading] = useState(true);

  // States cho dữ liệu
  const [vocabs, setVocabs] = useState([]);
  const [grammars, setGrammars] = useState([]);
  const [quizzes, setQuizzes] = useState([]);

  // States cho Modal Thêm mới
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(""); // vocab | grammar | quiz
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchLessonAndContent();
  }, [lessonId]);

  const fetchLessonAndContent = async () => {
    setLoading(true);
    try {
      const [lessonRes, vocabRes, grammarRes, quizRes] = await Promise.all([
        axiosClient.get(`/lessons/${lessonId}`),
        axiosClient.get(`/vocabularies/lesson/${lessonId}`),
        axiosClient.get(`/grammars/lesson/${lessonId}`),
        axiosClient.get(`/quizzes/lesson/${lessonId}`),
      ]);

      setLesson(lessonRes.data);
      setVocabs(vocabRes.data);
      setGrammars(grammarRes.data);
      setQuizzes(quizRes.data);
    } catch (error) {
      toast.error("Không thể tải dữ liệu nội dung bài học");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa mục này?")) return;

    try {
      let endpoint = "";
      if (type === "vocab") endpoint = `/vocabularies/${id}`;
      else if (type === "grammar") endpoint = `/grammars/${id}`;
      else if (type === "quiz") endpoint = `/quizzes/${id}`;

      const res = await axiosClient.delete(endpoint);
      if (res.success) {
        toast.success("Xóa thành công");
        if (type === "vocab") setVocabs(vocabs.filter((v) => v.id !== id));
        else if (type === "grammar")
          setGrammars(grammars.filter((g) => g.id !== id));
        else if (type === "quiz")
          setQuizzes(quizzes.filter((q) => q.id !== id));
      }
    } catch (error) {
      toast.error("Lỗi khi xóa dữ liệu");
    }
  };

  const openAddModal = (type) => {
    setModalType(type);
    if (type === "vocab") {
      setFormData({
        lesson_id: lessonId,
        word: "",
        meaning: "",
        word_type: "noun",
        pronunciation: "",
        example_en: "",
        example_vi: "",
      });
    } else if (type === "grammar") {
      setFormData({
        lesson_id: lessonId,
        title: "",
        structure: "",
        explanation: "",
        example_en: "",
        example_vi: "",
      });
    } else if (type === "quiz") {
      setFormData({
        lesson_id: lessonId,
        title: "",
        passing_score: 1,
        points_reward: 50,
      });
    }
    setShowModal(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let endpoint = "";
      if (modalType === "vocab") endpoint = "/vocabularies";
      else if (modalType === "grammar") endpoint = "/grammars";
      else if (modalType === "quiz") endpoint = "/quizzes";

      const res = await axiosClient.post(endpoint, formData);
      if (res.success) {
        toast.success("Thêm mới thành công");
        setShowModal(false);
        fetchLessonAndContent(); // Reload dữ liệu
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi lưu dữ liệu");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* HEADER & BREADCRUMB */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 bg-white border border-slate-200 text-slate-500 rounded-full flex items-center justify-center hover:bg-slate-50 transition shadow-sm"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            {lesson?.title}
          </h1>
          <p className="text-sm font-medium text-slate-500">
            Quản lý chi tiết nội dung kiến thức và bài tập
          </p>
        </div>
      </div>

      {/* TABS SELECTOR */}
      <div className="flex bg-white p-2 rounded-2xl border border-slate-100 shadow-sm w-max">
        {[
          { id: "vocab", label: "Từ vựng", icon: BookOpen },
          { id: "grammar", label: "Ngữ pháp", icon: FileText },
          { id: "quiz", label: "Bài tập Quiz", icon: HelpCircle },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all ${
              activeTab === tab.id
                ? "bg-slate-900 text-white shadow-lg"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* CONTENT AREA */}
      <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm min-h-[400px]">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">
            Danh sách{" "}
            {activeTab === "vocab"
              ? "Từ vựng"
              : activeTab === "grammar"
                ? "Cấu trúc Ngữ pháp"
                : "Bài tập Quiz"}
          </h2>
          <button
            onClick={() => openAddModal(activeTab)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition shadow-md"
          >
            <Plus size={18} /> Thêm mới
          </button>
        </div>

        {/* RENDER DỮ LIỆU THEO TAB */}
        <div className="grid gap-4">
          {activeTab === "vocab" &&
            vocabs.map((v) => (
              <div
                key={v.id}
                className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center group"
              >
                <div>
                  <p className="text-lg font-black text-blue-600">
                    {v.word}{" "}
                    <span className="text-xs font-medium text-slate-400">
                      ({v.word_type})
                    </span>
                  </p>
                  <p className="text-sm font-bold text-slate-700">
                    {v.meaning}
                  </p>
                </div>
                <div className="flex gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleDelete("vocab", v.id)}
                    className="p-2 text-slate-400 hover:text-red-600 bg-white rounded-lg border border-slate-200"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}

          {activeTab === "grammar" &&
            grammars.map((g) => (
              <div
                key={g.id}
                className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center group"
              >
                <div className="flex-1">
                  <p className="text-lg font-black text-blue-600">{g.title}</p>
                  <p className="text-sm font-mono font-bold text-slate-600 bg-white w-max px-2 py-1 rounded mt-1">
                    {g.structure}
                  </p>
                </div>
                <div className="flex gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleDelete("grammar", g.id)}
                    className="p-2 text-slate-400 hover:text-red-600 bg-white rounded-lg border border-slate-200"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}

          {activeTab === "quiz" &&
            quizzes.map((q) => (
              <div
                key={q.id}
                className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center group"
              >
                <div>
                  <p className="text-lg font-black text-slate-800">{q.title}</p>
                  <p className="text-xs font-bold text-slate-400">
                    Yêu cầu: {q.passing_score} câu đúng - Thưởng:{" "}
                    {q.points_reward}đ
                  </p>
                </div>
                <div className="flex gap-2 items-center">
                  <Link
                    to={`/admin/quizzes/${q.id}/questions`}
                    className="px-4 py-2 bg-white text-blue-600 font-bold text-xs rounded-lg border border-blue-200 hover:bg-blue-600 hover:text-white transition"
                  >
                    Quản lý Câu hỏi & Đáp án
                  </Link>
                  <button
                    onClick={() => handleDelete("quiz", q.id)}
                    className="p-2 text-slate-400 hover:text-red-600 bg-white rounded-lg border border-slate-200"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}

          {((activeTab === "vocab" && vocabs.length === 0) ||
            (activeTab === "grammar" && grammars.length === 0) ||
            (activeTab === "quiz" && quizzes.length === 0)) && (
            <div className="text-center py-10 text-slate-400 font-medium italic">
              Chưa có dữ liệu cho mục này.
            </div>
          )}
        </div>
      </div>

      {/* MODAL THÊM MỚI (Dùng chung) */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-[2rem] w-full max-w-xl shadow-2xl overflow-hidden border border-slate-100">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-800">
                Thêm{" "}
                {modalType === "vocab"
                  ? "Từ vựng"
                  : modalType === "grammar"
                    ? "Ngữ pháp"
                    : "Bài tập Quiz"}{" "}
                mới
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>
            </div>
            <form
              onSubmit={handleModalSubmit}
              className="p-8 space-y-4 max-h-[70vh] overflow-y-auto"
            >
              {modalType === "vocab" && (
                <>
                  <input
                    type="text"
                    placeholder="Từ vựng (word)"
                    className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-blue-500 outline-none font-bold"
                    value={formData.word}
                    onChange={(e) =>
                      setFormData({ ...formData, word: e.target.value })
                    }
                    required
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Phát âm"
                      className="p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-blue-500 outline-none font-bold"
                      value={formData.pronunciation}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          pronunciation: e.target.value,
                        })
                      }
                    />
                    <select
                      className="p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-blue-500 outline-none font-bold"
                      value={formData.word_type}
                      onChange={(e) =>
                        setFormData({ ...formData, word_type: e.target.value })
                      }
                    >
                      <option value="noun">Danh từ (Noun)</option>
                      <option value="verb">Động từ (Verb)</option>
                      <option value="adj">Tính từ (Adj)</option>
                      <option value="adv">Trạng từ (Adv)</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Nghĩa tiếng Việt"
                    className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-blue-500 outline-none font-bold"
                    value={formData.meaning}
                    onChange={(e) =>
                      setFormData({ ...formData, meaning: e.target.value })
                    }
                    required
                  />
                </>
              )}

              {modalType === "grammar" && (
                <>
                  <input
                    type="text"
                    placeholder="Tên chủ điểm ngữ pháp"
                    className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-blue-500 outline-none font-bold"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    required
                  />
                  <input
                    type="text"
                    placeholder="Cấu trúc (Structure)"
                    className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-blue-500 outline-none font-mono font-bold"
                    value={formData.structure}
                    onChange={(e) =>
                      setFormData({ ...formData, structure: e.target.value })
                    }
                    required
                  />
                  <textarea
                    placeholder="Giải thích cách dùng"
                    className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-blue-500 outline-none font-medium"
                    rows="3"
                    value={formData.explanation}
                    onChange={(e) =>
                      setFormData({ ...formData, explanation: e.target.value })
                    }
                  ></textarea>
                </>
              )}

              {modalType === "quiz" && (
                <>
                  <input
                    type="text"
                    placeholder="Tên bài tập quiz"
                    className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-blue-500 outline-none font-bold"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    required
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                        Số câu đúng tối thiểu
                      </label>
                      <input
                        type="number"
                        className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-blue-500 outline-none font-bold"
                        value={formData.passing_score}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            passing_score: parseInt(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                        Điểm thưởng khi hoàn thành
                      </label>
                      <input
                        type="number"
                        className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:border-blue-500 outline-none font-bold"
                        value={formData.points_reward}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            points_reward: parseInt(e.target.value),
                          })
                        }
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black shadow-xl hover:bg-blue-600 transition flex items-center justify-center gap-2"
              >
                {saving ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Save size={20} />
                )}{" "}
                Lưu dữ liệu
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLessonContent;
