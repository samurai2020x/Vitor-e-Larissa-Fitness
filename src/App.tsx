/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Users, 
  Dumbbell, 
  LayoutDashboard, 
  TrendingUp, 
  Plus, 
  Search, 
  ChevronRight, 
  Camera, 
  History,
  Info,
  ChevronLeft,
  X,
  Check,
  Edit2,
  Trash2,
  Scale,
  Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, storage } from './lib/utils';
import type { Student, Exercise, Program, ProgramExercise, LoadLog, WeightLog } from './types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// --- Teacher Pages ---

const Dashboard = () => {
  const students = storage.get<Student>('students');
  const exercises = storage.get<Exercise>('exercises');
  
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 mb-2">Monitoramento</h1>
        <p className="text-gray-500 text-lg">Olá, Professor. Veja como está o progresso da sua equipe hoje.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-bl-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-500" />
          <div className="flex items-center gap-4 mb-6">
            <div className="p-4 bg-blue-50 rounded-2xl text-blue-600 shadow-sm">
              <Users size={24} />
            </div>
            <span className="text-sm font-bold text-gray-400 uppercase tracking-[0.2em]">Alunos Ativos</span>
          </div>
          <div className="text-6xl font-bold tracking-tighter">{students.length}</div>
        </div>
        
        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50/50 rounded-bl-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-500" />
          <div className="flex items-center gap-4 mb-6">
            <div className="p-4 bg-orange-50 rounded-2xl text-orange-600 shadow-sm">
              <Dumbbell size={24} />
            </div>
            <span className="text-sm font-bold text-gray-400 uppercase tracking-[0.2em]">Exercícios</span>
          </div>
          <div className="text-6xl font-bold tracking-tighter">{exercises.length}</div>
        </div>
      </div>

      <section className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
          <h2 className="text-xl font-bold">Acesso Rápido aos Alunos</h2>
          <Link to="/students" className="text-orange-600 text-sm font-bold hover:underline underline-offset-4 flex items-center gap-2">
            Ver Todos <ChevronRight size={16} />
          </Link>
        </div>
        <div className="divide-y divide-gray-50">
          {students.slice(0, 5).map(student => (
            <Link key={student.id} to={`/students/${student.id}`} className="flex items-center gap-6 p-6 hover:bg-gray-50 transition-all group">
              <img 
                src={student.photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${student.name}`} 
                alt={student.name} 
                className="w-16 h-16 rounded-3xl object-cover bg-gray-100 shadow-md group-hover:scale-105 transition-transform"
              />
              <div className="flex-1">
                <div className="font-bold text-lg text-gray-900 group-hover:text-black">{student.name}</div>
                <div className="text-sm text-gray-500 font-medium italic">{student.goal || 'Foco a definir'}</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-black group-hover:text-white transition-all">
                <ChevronRight size={20} />
              </div>
            </Link>
          ))}
          {students.length === 0 && (
            <div className="p-20 text-center">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users size={32} className="text-gray-300" />
              </div>
              <p className="text-gray-400 font-medium italic">Sua lista de alunos está vazia. Comece pelo botão "Novo Aluno".</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const StudentsPage = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', goal: '', photoUrl: '', notes: '', password: '', trainingStartDate: '', trainingChangeDate: '' });

  useEffect(() => {
    setStudents(storage.get<Student>('students'));
  }, []);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const id = crypto.randomUUID();
    const student: Student = {
      ...newStudent,
      id,
      createdAt: new Date().toISOString()
    };
    storage.add('students', student);
    setStudents([...students, student]);
    setIsAdding(false);
    setNewStudent({ name: '', goal: '', photoUrl: '', notes: '', password: '', trainingStartDate: '', trainingChangeDate: '' });
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Tem certeza que deseja excluir este aluno? Todos os treinos e registros serão perdidos.')) {
      storage.delete('students', id);
      setStudents(students.filter(s => s.id !== id));
      
      // Optional: clean up programs and exercises for this student
      const programs = storage.get<Program>('programs');
      const studentPrograms = programs.filter(p => p.studentId === id);
      studentPrograms.forEach(p => storage.delete('programs', p.id));
      
      const allProgEx = storage.get<ProgramExercise>('program_exercises');
      const progExIds = allProgEx.filter(pe => studentPrograms.some(p => p.id === pe.programId)).map(pe => pe.id);
      progExIds.forEach(peId => storage.delete('program_exercises', peId));
    }
  };

  const filtered = students.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-gray-900">Meus Alunos</h1>
          <p className="text-gray-500 mt-1 text-lg">Acompanhe a evolução de cada atleta individualmente.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="w-full md:w-auto bg-black text-white px-8 py-4 rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-800 transition-all shadow-xl shadow-black/10 font-bold active:scale-95"
        >
          <Plus size={20} />
          <span>Cadastrar Novo Aluno</span>
        </button>
      </header>

      <div className="relative group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={20} />
        <input 
          type="text" 
          placeholder="Pesquisar por nome do aluno..." 
          className="w-full bg-white border-2 border-gray-100 rounded-[1.5rem] py-4 pl-14 pr-6 focus:outline-none focus:border-black transition-all shadow-sm text-lg"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(student => (
          <Link 
            key={student.id} 
            to={`/students/${student.id}`}
            className="group bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:border-black/5 transition-all flex items-center gap-5 relative"
          >
            <div className="relative">
              <img 
                src={student.photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${student.name}`} 
                alt={student.name} 
                className="w-20 h-20 rounded-[1.5rem] object-cover bg-gray-100 shadow-lg group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 border-4 border-white rounded-full shadow-sm" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-xl truncate text-gray-900 group-hover:text-black">{student.name}</div>
              <div className="text-orange-600 text-sm font-bold truncate opacity-80 uppercase tracking-wider">{student.goal}</div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-black group-hover:text-white transition-all transform group-hover:translate-x-1">
                <ChevronRight size={22} />
              </div>
              <button 
                onClick={(e) => handleDelete(e, student.id)}
                className="w-10 h-10 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                title="Excluir Aluno"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </Link>
        ))}
      </div>

      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 bg-black/60 backdrop-blur-sm px-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 100 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 100 }}
              className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                <h3 className="text-2xl font-bold">Novo Perfil de Aluno</h3>
                <button onClick={() => setIsAdding(false)} className="text-gray-400 hover:text-black p-2"><X size={28} /></button>
              </div>
              <form onSubmit={handleAdd} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Nome do Atleta</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-lg font-medium outline-none" 
                    value={newStudent.name}
                    onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Principal Objetivo</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Queima de gordura, Hipertrofia..."
                    className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-lg font-medium outline-none" 
                    value={newStudent.goal}
                    onChange={e => setNewStudent({...newStudent, goal: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Link da Foto (URL)</label>
                  <input 
                    type="url" 
                    placeholder="Deixe vazio para avatar aleatório"
                    className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-lg font-medium outline-none placeholder:text-gray-300" 
                    value={newStudent.photoUrl}
                    onChange={e => setNewStudent({...newStudent, photoUrl: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Início do Treino</label>
                    <input 
                      type="date" 
                      className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-sm font-medium outline-none" 
                      value={newStudent.trainingStartDate}
                      onChange={e => setNewStudent({...newStudent, trainingStartDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Troca do Treino</label>
                    <input 
                      type="date" 
                      className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-sm font-medium outline-none" 
                      value={newStudent.trainingChangeDate}
                      onChange={e => setNewStudent({...newStudent, trainingChangeDate: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Senha de Acesso</label>
                  <input 
                    required
                    type="password" 
                    placeholder="Senha para este aluno"
                    className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-lg font-medium outline-none" 
                    value={newStudent.password}
                    onChange={e => setNewStudent({...newStudent, password: e.target.value})}
                  />
                </div>
                <button 
                  type="submit" 
                  className="w-full bg-black text-white py-5 rounded-3xl font-bold text-lg mt-6 hover:bg-gray-800 transition-all shadow-2xl shadow-black/20 transform active:scale-95"
                >
                  Criar Perfil de Acesso
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ExerciseLibrary = () => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newEx, setNewEx] = useState({ name: '', muscleGroup: '', description: '' });

  useEffect(() => {
    setExercises(storage.get<Exercise>('exercises'));
  }, []);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const ex: Exercise = { ...newEx, id: crypto.randomUUID() };
    storage.add('exercises', ex);
    setExercises([...exercises, ex]);
    setIsAdding(false);
    setNewEx({ name: '', muscleGroup: '', description: '' });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-gray-900">Biblioteca de Movimentos</h1>
          <p className="text-gray-500 mt-1 text-lg">Catálogo técnico de exercícios para prescrição.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="w-full md:w-auto bg-black text-white px-8 py-4 rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-800 transition-all shadow-xl shadow-black/10 font-bold"
        >
          <Plus size={20} />
          <span>Novo Exercício</span>
        </button>
      </header>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50/50 text-left border-b border-gray-100">
                <th className="p-6 text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Nome do Exercício</th>
                <th className="p-6 text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Grupo Primário</th>
                <th className="p-6 text-xs font-bold text-gray-400 uppercase tracking-[0.2em] text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {exercises.map(ex => (
                <tr key={ex.id} className="hover:bg-gray-50/30 transition-colors group">
                  <td className="p-6">
                    <div className="font-bold text-lg text-gray-900">{ex.name}</div>
                    <div className="text-xs text-gray-400 italic line-clamp-1">{ex.description || 'Sem descrição técnica'}</div>
                  </td>
                  <td className="p-6">
                    <span className="bg-orange-50 text-orange-600 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                      {ex.muscleGroup}
                    </span>
                  </td>
                  <td className="p-6">
                    <div className="flex justify-end gap-2">
                      <button className="p-3 text-gray-300 hover:text-black hover:bg-white hover:shadow-sm rounded-xl transition-all"><Edit2 size={18} /></button>
                      <button 
                        onClick={() => {
                          if(confirm('Remover este exercício permanentemente?')) {
                            storage.delete('exercises', ex.id);
                            setExercises(exercises.filter(i => i.id !== ex.id));
                          }
                        }}
                        className="p-3 text-gray-300 hover:text-red-500 hover:bg-white hover:shadow-sm rounded-xl transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {exercises.length === 0 && (
          <div className="p-24 text-center">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Dumbbell size={40} className="text-gray-200" />
            </div>
            <p className="text-gray-400 font-medium italic">Nenhum exercício cadastrado. Alimente sua biblioteca para começar.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 bg-black/60 backdrop-blur-sm px-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 100 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 100 }}
              className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                <h3 className="text-2xl font-bold">Cadastrar Exercício</h3>
                <button onClick={() => setIsAdding(false)} className="text-gray-400 hover:text-black p-2"><X size={28} /></button>
              </div>
              <form onSubmit={handleAdd} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Nome</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="Ex: Agachamento Livre, Supino Reto..."
                    className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-lg font-medium outline-none" 
                    value={newEx.name}
                    onChange={e => setNewEx({...newEx, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Foco Muscular</label>
                  <select 
                    required 
                    className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-lg font-medium outline-none appearance-none" 
                    value={newEx.muscleGroup}
                    onChange={e => setNewEx({...newEx, muscleGroup: e.target.value})}
                  >
                    <option value="">Selecione o grupo...</option>
                    <option value="Peitoral">Peitoral</option>
                    <option value="Costas">Costas</option>
                    <option value="Quadríceps">Quadríceps (Pernas Anterior)</option>
                    <option value="Posterior">Posterior (Pernas Posterior)</option>
                    <option value="Glúteos">Glúteos</option>
                    <option value="Panturrilha">Panturrilha</option>
                    <option value="Bíceps">Bíceps</option>
                    <option value="Tríceps">Tríceps</option>
                    <option value="Ombros">Ombros</option>
                    <option value="Core/Abdômen">Core / Abdômen</option>
                    <option value="Cardio">Cardio / Resistência</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Informações Adicionais</label>
                  <textarea 
                    placeholder="Dicas de execução, postura, equipamentos..."
                    className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-lg font-medium outline-none h-32 resize-none" 
                    value={newEx.description}
                    onChange={e => setNewEx({...newEx, description: e.target.value})}
                  />
                </div>
                <button 
                  type="submit" 
                  className="w-full bg-black text-white py-5 rounded-3xl font-bold text-lg mt-6 hover:bg-gray-800 transition-all shadow-2xl shadow-black/20 active:scale-95"
                >
                  Salvar na Biblioteca
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};


// --- State & Context ---

type UserRole = 'teacher' | 'student';

const AppContent = () => {
  const [userRole, setUserRole] = useState<UserRole | null>(() => {
    return localStorage.getItem('userRole') as UserRole || null;
  });
  const [activeStudentId, setActiveStudentId] = useState<string | null>(() => {
    return localStorage.getItem('activeStudentId') || null;
  });

  // Initialize teacher password if not set
  useEffect(() => {
    if (!localStorage.getItem('teacher_password')) {
      localStorage.setItem('teacher_password', 'vitorlarissa2024'); // Default password
    }
  }, []);

  const handleLogout = () => {
    setUserRole(null);
    setActiveStudentId(null);
    localStorage.removeItem('userRole');
    localStorage.removeItem('activeStudentId');
  };

  const loginAsTeacher = (password: string) => {
    const savedPassword = localStorage.getItem('teacher_password');
    if (password === savedPassword) {
      setUserRole('teacher');
      localStorage.setItem('userRole', 'teacher');
      return true;
    }
    return false;
  };

  const loginAsStudent = (id: string, password: string) => {
    const students = storage.get<Student>('students');
    const student = students.find(s => s.id === id);
    if (student && (student as any).password === password) {
      setUserRole('student');
      setActiveStudentId(id);
      localStorage.setItem('userRole', 'student');
      localStorage.setItem('activeStudentId', id);
      return true;
    }
    return false;
  };

  if (!userRole) {
    return <Login onTeacherLogin={loginAsTeacher} onStudentLogin={loginAsStudent} />;
  }

  return (
    <BrowserRouter>
      <AppLayout role={userRole} onLogout={handleLogout}>
        <Routes>
          {userRole === 'teacher' ? (
            <>
              <Route path="/" element={<Dashboard />} />
              <Route path="/students" element={<StudentsPage />} />
              <Route path="/students/:id" element={<StudentDetail role="teacher" />} />
              <Route path="/exercises" element={<ExerciseLibrary />} />
              <Route path="*" element={<Dashboard />} />
            </>
          ) : (
            <>
              <Route path="/" element={<StudentDetail role="student" studentId={activeStudentId!} />} />
              <Route path="*" element={<StudentDetail role="student" studentId={activeStudentId!} />} />
            </>
          )}
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
};

const Login = ({ onTeacherLogin, onStudentLogin }: { onTeacherLogin: (p: string) => boolean, onStudentLogin: (id: string, p: string) => boolean }) => {
  const students = storage.get<Student>('students');
  const [mode, setMode] = useState<'role_selection' | 'student_selection' | 'teacher_pass' | 'student_pass'>('role_selection');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onTeacherLogin(password)) {
      setError('');
    } else {
      setError('Senha incorreta.');
    }
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStudent && onStudentLogin(selectedStudent.id, password)) {
      setError('');
    } else {
      setError('Senha incorreta.');
    }
  };
  
  return (
    <div className="min-h-screen bg-[#F3F4F6] font-sans">
      {/* Global Banner */}
      <div className="bg-orange-600 text-white h-40 flex items-center justify-center px-4 text-center shadow-md relative z-50 overflow-hidden">
        <img src="/banner.png" alt="" className="absolute inset-0 w-full h-full object-cover opacity-100" onError={(e) => (e.currentTarget.style.display = 'none')} />
      </div>

      <div className="flex items-center justify-center p-6 min-h-[calc(100vh-160px)]">
        <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="w-32 h-32 bg-white rounded-[2rem] flex items-center justify-center shadow-xl shadow-orange-600/10 mx-auto mb-6 p-4 overflow-hidden relative">
             <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Vitor & Larissa <span className="font-light text-orange-600">Fitness</span></h1>
          <p className="text-gray-500 mt-2">
            {mode === 'role_selection' ? 'Bem-vindo! Como deseja acessar?' : 
             mode === 'student_selection' ? 'Escolha seu perfil de aluno' :
             mode === 'teacher_pass' ? 'Acesso Restrito ao Professor' : 'Identifique-se agora'}
          </p>
        </div>

        <div className="grid gap-4">
          {mode === 'role_selection' && (
            <>
              <button 
                onClick={() => { setMode('teacher_pass'); setPassword(''); setError(''); }}
                className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col items-center gap-4 text-center group"
              >
                <div className="p-5 bg-black text-white rounded-[1.5rem] group-hover:scale-110 transition-transform shadow-lg shadow-black/20">
                  <Users size={32} />
                </div>
                <div>
                  <div className="font-bold text-xl">Professor</div>
                  <div className="text-sm text-gray-500 mt-1">Gestão de treinos e acompanhamento</div>
                </div>
              </button>

              <button 
                onClick={() => { setMode('student_selection'); setPassword(''); setError(''); }}
                className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col items-center gap-4 text-center group"
              >
                <div className="p-5 bg-orange-600 text-white rounded-[1.5rem] group-hover:scale-110 transition-transform shadow-lg shadow-orange-600/20">
                  <Dumbbell size={32} />
                </div>
                <div>
                  <div className="font-bold text-xl text-orange-600">Aluno</div>
                  <div className="text-sm text-gray-500 mt-1">Visualizar treinos e registrar evolução</div>
                </div>
              </button>
            </>
          )}

          {mode === 'student_selection' && (
            <motion.div 
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-lg">Selecionar Aluno</h2>
                <button onClick={() => setMode('role_selection')} className="text-xs font-bold text-gray-400 hover:text-black">VOLTAR</button>
              </div>
              
              <div className="space-y-3 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
                {students.map(s => (
                  <button 
                    key={s.id}
                    onClick={() => { setSelectedStudent(s); setMode('student_pass'); setPassword(''); setError(''); }}
                    className="w-full flex items-center gap-4 p-3 rounded-2xl border border-gray-50 hover:border-orange-200 hover:bg-orange-50/50 transition-all text-left"
                  >
                    <img 
                      src={s.photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.name}`} 
                      className="w-12 h-12 rounded-xl object-cover shadow-sm"
                    />
                    <div>
                      <div className="font-bold text-gray-900">{s.name}</div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{s.goal || 'Foco a definir'}</div>
                    </div>
                  </button>
                ))}
                {students.length === 0 && (
                  <div className="py-12 text-center text-gray-400 italic text-sm">
                    Nenhum aluno cadastrado.<br/>
                    Contate seu professor.
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {mode === 'teacher_pass' && (
            <motion.form 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleTeacherSubmit}
              className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6"
            >
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Senha do Professor</label>
                <input 
                  autoFocus
                  required
                  type="password" 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-gray-100 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all outline-none"
                  placeholder="Digite sua senha..."
                />
              </div>
              {error && <p className="text-red-500 text-sm font-medium text-center">{error}</p>}
              <div className="flex gap-2">
                <button 
                  type="button"
                  onClick={() => setMode('role_selection')}
                  className="flex-1 bg-gray-100 text-gray-500 py-4 rounded-2xl font-bold"
                >Voltar</button>
                <button 
                  type="submit"
                  className="flex-[2] bg-black text-white py-4 rounded-2xl font-bold shadow-lg shadow-black/20"
                >Entrar</button>
              </div>
            </motion.form>
          )}

          {mode === 'student_pass' && selectedStudent && (
            <motion.form 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleStudentSubmit}
              className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6"
            >
              <div className="flex items-center gap-4 mb-4">
                <img 
                  src={selectedStudent.photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedStudent.name}`} 
                  className="w-16 h-16 rounded-2xl object-cover"
                />
                <div>
                  <div className="font-bold text-xl">{selectedStudent.name}</div>
                  <div className="text-sm text-gray-500">Olá! Digite sua senha:</div>
                </div>
              </div>
              <div className="space-y-2">
                <input 
                  autoFocus
                  required
                  type="password" 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all outline-none"
                  placeholder="Sua senha de treino..."
                />
              </div>
              {error && <p className="text-red-500 text-sm font-medium text-center">{error}</p>}
              <div className="flex gap-2">
                <button 
                  type="button"
                  onClick={() => setMode('selection')}
                  className="flex-1 bg-gray-100 text-gray-500 py-4 rounded-2xl font-bold"
                >Trocar Perfil</button>
                <button 
                  type="submit"
                  className="flex-[2] bg-orange-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-orange-600/20"
                >Começar Treino</button>
              </div>
            </motion.form>
          )}
        </div>
      </div>
    </div>
  </div>
);
};

export default function App() {
  return <AppContent />;
}

// --- Component Modifications ---

const StudentDetail = ({ role, studentId: propStudentId }: { role: UserRole, studentId?: string }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const studentId = propStudentId || location.pathname.split('/').pop() || '';
  
  const [student, setStudent] = useState<Student | null>(null);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [isAddingProgram, setIsAddingProgram] = useState(false);
  const [newProgramName, setNewProgramName] = useState('Treino ');

  const [activeTab, setActiveTab] = useState<'programs' | 'history' | 'weight'>(role === 'student' ? 'programs' : 'programs');

  const [expandedProgramId, setExpandedProgramId] = useState<string | null>(null);
  const [programExercises, setProgramExercises] = useState<ProgramExercise[]>([]);
  const [isAddingExerciseToProgram, setIsAddingExerciseToProgram] = useState<string | null>(null);
  
  const [loadLogs, setLoadLogs] = useState<LoadLog[]>([]);
  const [isLoggingLoad, setIsLoggingLoad] = useState<string | null>(null);
  const [newLog, setNewLog] = useState({ load: '', notes: '', date: format(new Date(), 'yyyy-MM-dd') });

  const [isEditingStudent, setIsEditingStudent] = useState(false);
  const [editingStudentData, setEditingStudentData] = useState<Partial<Student>>({});

  const [isLoggingWeight, setIsLoggingWeight] = useState(false);
  const [newWeight, setNewWeight] = useState({ weight: '', date: format(new Date(), 'yyyy-MM-dd') });

  const [isEditingProgramExercise, setIsEditingProgramExercise] = useState<string | null>(null);
  const [editingPEData, setEditingPEData] = useState<Partial<ProgramExercise>>({});

  const exercises = storage.get<Exercise>('exercises');

  useEffect(() => {
    const students = storage.get<Student>('students');
    const s = students.find(x => x.id === studentId);
    if (s) {
      setStudent(s);
      const allPrograms = storage.get<Program>('programs');
      setPrograms(allPrograms.filter(p => p.studentId === studentId).sort((a,b) => a.name.localeCompare(b.name)));
      
      const allProgEx = storage.get<ProgramExercise>('program_exercises');
      setProgramExercises(allProgEx);

      const allLogs = storage.get<LoadLog>('load_logs');
      setLoadLogs(allLogs);
    }
  }, [studentId]);

  if (!student) return <div>Carregando...</div>;

  const addProgram = (e: React.FormEvent) => {
    e.preventDefault();
    const p: Program = {
      id: crypto.randomUUID(),
      studentId,
      name: newProgramName,
      active: true,
      createdAt: new Date().toISOString()
    };
    storage.add('programs', p);
    setPrograms([...programs, p].sort((a,b) => a.name.localeCompare(b.name)));
    setIsAddingProgram(false);
    setNewProgramName('Treino ');
  };

  const addExToProgram = (programId: string, exId: string) => {
    const pe: ProgramExercise = {
      id: crypto.randomUUID(),
      programId,
      exerciseId: exId,
      sets: '3',
      reps: '12',
      restTime: '60s',
      teacherNotes: '',
      order: programExercises.filter(x => x.programId === programId).length
    };
    storage.add('program_exercises', pe);
    setProgramExercises([...programExercises, pe]);
    setIsAddingExerciseToProgram(null);
  };

  const addLoadLog = (peId: string) => {
    const log: LoadLog = {
      id: crypto.randomUUID(),
      programExerciseId: peId,
      load: newLog.load,
      date: new Date(newLog.date).toISOString(),
      studentNotes: newLog.notes
    };
    storage.add('load_logs', log);
    setLoadLogs([...loadLogs, log]);
    setIsLoggingLoad(null);
    setNewLog({ load: '', notes: '', date: format(new Date(), 'yyyy-MM-dd') });
  };

  const handleUpdateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    const updated = { ...student, ...editingStudentData };
    storage.update('students', student.id, updated);
    setStudent(updated as Student);
    setIsEditingStudent(false);
  };

  const handleUpdateProgramExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditingProgramExercise) return;
    storage.update('program_exercises', isEditingProgramExercise, editingPEData);
    setProgramExercises(programExercises.map(pe => pe.id === isEditingProgramExercise ? { ...pe, ...editingPEData } : pe));
    setIsEditingProgramExercise(null);
  };

  const handleAddWeightLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    const weight = parseFloat(newWeight.weight);
    if (isNaN(weight)) return;

    const log: WeightLog = {
      id: crypto.randomUUID(),
      weight,
      date: new Date(newWeight.date).toISOString()
    };

    const history = student.weightHistory || [];
    const updated: Student = {
      ...student,
      currentWeight: weight,
      weightHistory: [...history, log].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    };

    storage.update('students', student.id, updated);
    setStudent(updated);
    setIsLoggingWeight(false);
    setNewWeight({ weight: '', date: format(new Date(), 'yyyy-MM-dd') });
  };

  const currentProgramExercises = programExercises.filter(pe => programs.some(p => p.id === pe.programId));

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
      <header className="flex flex-col md:flex-row gap-6 items-start md:items-center">
        {role === 'teacher' && (
          <button onClick={() => navigate('/students')} className="p-2 -ml-2 text-gray-400 hover:text-black">
            <ChevronLeft size={24} />
          </button>
        )}
        <img 
          src={student.photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${student.name}`} 
          alt={student.name} 
          className="w-24 h-24 rounded-3xl object-cover border-4 border-white shadow-xl"
        />
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <h1 className="text-3xl font-semibold mb-1">{student.name}</h1>
            <button 
              onClick={() => {
                setEditingStudentData(student);
                setIsEditingStudent(true);
              }}
              className="p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-full transition-all"
              title="Editar Perfil"
            >
              <Settings size={20} />
            </button>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-1.5 text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full font-medium italic">
              <TrendingUp size={14} /> {student.goal || 'Sem objetivo'}
            </span>
            <span className="flex items-center gap-1.5 text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full font-medium italic cursor-pointer hover:bg-blue-100 transition-colors" onClick={() => setIsLoggingWeight(true)}>
              <Scale size={14} /> {student.currentWeight ? `${student.currentWeight} kg` : 'Registrar Peso'}
            </span>
            <span className="flex items-center gap-1.5 text-gray-500">
              <History size={14} /> Membro desde {format(new Date(student.createdAt), 'MMM yyyy', { locale: ptBR })}
            </span>
          </div>
          {(student.trainingStartDate || student.trainingChangeDate) && (
            <div className="mt-4 flex flex-wrap gap-4 text-xs font-bold uppercase tracking-widest">
              {student.trainingStartDate && (
                <div className="bg-green-50 text-green-700 px-3 py-1.5 rounded-lg border border-green-100 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  Início: {format(new Date(student.trainingStartDate), 'dd/MM/yy')}
                </div>
              )}
              {student.trainingChangeDate && (
                <div className="bg-red-50 text-red-700 px-3 py-1.5 rounded-lg border border-red-100 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  Troca: {format(new Date(student.trainingChangeDate), 'dd/MM/yy')}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <div className="flex gap-8 border-b border-gray-100">
        <button 
          onClick={() => setActiveTab('programs')}
          className={cn(
            "pb-4 px-2 font-medium transition-all text-sm uppercase tracking-wider relative",
            activeTab === 'programs' ? "text-black" : "text-gray-400 hover:text-gray-600"
          )}
        >
          {role === 'teacher' ? 'Programas de Treino' : 'Meus Treinos'}
          {activeTab === 'programs' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-black" />}
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={cn(
            "pb-4 px-2 font-medium transition-all text-sm uppercase tracking-wider relative",
            activeTab === 'history' ? "text-black" : "text-gray-400 hover:text-gray-600"
          )}
        >
          Histórico de Carga
          {activeTab === 'history' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-black" />}
        </button>
        <button 
          onClick={() => setActiveTab('weight')}
          className={cn(
            "pb-4 px-2 font-medium transition-all text-sm uppercase tracking-wider relative",
            activeTab === 'weight' ? "text-black" : "text-gray-400 hover:text-gray-600"
          )}
        >
          Peso & Evolução
          {activeTab === 'weight' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-black" />}
        </button>
      </div>

      {activeTab === 'programs' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">{role === 'teacher' ? 'Treinos Atuais' : 'Selecione um Treino'}</h3>
            {role === 'teacher' && (
              <button 
                onClick={() => setIsAddingProgram(true)}
                className="text-sm font-medium flex items-center gap-1.5 p-2 bg-black text-white rounded-xl hover:bg-gray-800 transition-all font-bold"
              >
                <Plus size={16} /> Adicionar Treino (A, B, C...)
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4">
            {programs.map(program => {
              const items = programExercises.filter(pe => pe.programId === program.id);
              const label = program.name.replace('Treino ', '').charAt(0).toUpperCase();
              
              return (
                <div key={program.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                  <div 
                    className="p-4 flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => setExpandedProgramId(expandedProgramId === program.id ? null : program.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center font-bold">
                        {label || 'T'}
                      </div>
                      <div>
                        <div className="font-semibold">{program.name}</div>
                        <div className="text-xs text-gray-500 uppercase tracking-widest">{items.length} Exercícios</div>
                      </div>
                    </div>
                    <ChevronRight size={20} className={cn("text-gray-300 transition-transform", expandedProgramId === program.id && "rotate-90")} />
                  </div>
                  
                  {expandedProgramId === program.id && (
                    <div className="p-4 bg-gray-50/10 border-t border-gray-50 space-y-4">
                      {items.map(pe => {
                        const ex = exercises.find(e => e.id === pe.exerciseId);
                        const logs = loadLogs.filter(l => l.programExerciseId === pe.id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                        const lastLoad = logs[0]?.load || '--';

                        return (
                          <div key={pe.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h4 className="font-semibold text-lg">{ex?.name || 'Exercício Removido'}</h4>
                                <p className="text-xs text-gray-400 font-mono uppercase">{ex?.muscleGroup}</p>
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-semibold text-orange-600">{pe.sets} x {pe.reps}</div>
                                <div className="text-[10px] text-gray-400 uppercase tracking-wider">Configuração</div>
                              </div>
                            </div>
                            
                            {role === 'teacher' && (
                              <button 
                                onClick={() => {
                                  setIsEditingProgramExercise(pe.id);
                                  setEditingPEData(pe);
                                }}
                                className="w-full mb-3 p-1.5 border border-gray-100 rounded-lg text-[10px] font-bold text-gray-400 hover:text-black hover:border-black transition-all uppercase tracking-widest flex items-center justify-center gap-1.5"
                              >
                                <Edit2 size={10} /> Ajustar Séries/Reps
                              </button>
                            )}

                            {isEditingProgramExercise === pe.id && (
                              <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                                <motion.div 
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl p-6"
                                >
                                  <div className="flex justify-between items-center mb-6">
                                    <h3 className="font-bold text-lg">Ajustar Prescrição</h3>
                                    <button onClick={() => setIsEditingProgramExercise(null)}><X size={20} /></button>
                                  </div>
                                  <form onSubmit={handleUpdateProgramExercise} className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase">Séries</label>
                                        <input 
                                          className="w-full border rounded-xl px-3 py-2 text-sm" 
                                          value={editingPEData.sets || ''}
                                          onChange={e => setEditingPEData({...editingPEData, sets: e.target.value})}
                                        />
                                      </div>
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase">Reps</label>
                                        <input 
                                          className="w-full border rounded-xl px-3 py-2 text-sm" 
                                          value={editingPEData.reps || ''}
                                          onChange={e => setEditingPEData({...editingPEData, reps: e.target.value})}
                                        />
                                      </div>
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-bold text-gray-400 uppercase">Tempo de Descanso</label>
                                      <input 
                                        className="w-full border rounded-xl px-3 py-2 text-sm" 
                                        value={editingPEData.restTime || ''}
                                        onChange={e => setEditingPEData({...editingPEData, restTime: e.target.value})}
                                      />
                                    </div>
                                    <button type="submit" className="w-full bg-black text-white py-3 rounded-xl font-bold mt-2">Salvar Alterações</button>
                                  </form>
                                </motion.div>
                              </div>
                            )}

                            <div className="grid grid-cols-2 gap-4 mb-4">
                              <div className="bg-gray-50/50 p-2 rounded-xl text-center">
                                <div className="text-lg font-bold">{lastLoad}</div>
                                <div className="text-[10px] text-gray-400 uppercase tracking-tight">Última Carga</div>
                              </div>
                              <div className="bg-gray-50/50 p-2 rounded-xl text-center">
                                <div className="text-lg font-bold">{pe.restTime}</div>
                                <div className="text-[10px] text-gray-400 uppercase tracking-tight">Descanso</div>
                              </div>
                            </div>

                            {pe.teacherNotes && (
                              <div className="flex gap-2 p-3 bg-blue-50/50 rounded-xl mb-4 border border-blue-50">
                                <Info size={16} className="text-blue-500 shrink-0 mt-0.5" />
                                <div className="text-sm text-blue-800 italic leading-snug">"{pe.teacherNotes}"</div>
                              </div>
                            )}

                            <div className="flex gap-2">
                                <button 
                                  onClick={() => setIsLoggingLoad(pe.id)}
                                  className="flex-1 bg-black text-white text-xs font-bold py-3 rounded-xl hover:bg-gray-800 transition-colors shadow-lg shadow-black/10"
                                >
                                  {role === 'teacher' ? 'Ver/Registrar Carga' : 'Registrar Minha Carga'}
                                </button>
                                {role === 'teacher' && (
                                  <button 
                                    className="p-2 text-gray-400 hover:text-black border border-gray-100 rounded-xl"
                                    title="Editar Instrução do Professor"
                                    onClick={() => {
                                      const note = prompt('Instrução para melhoria do exercício:', pe.teacherNotes);
                                      if(note !== null) {
                                        storage.update<ProgramExercise>('program_exercises', pe.id, { teacherNotes: note });
                                        setProgramExercises([...programExercises.map(i => i.id === pe.id ? {...i, teacherNotes: note} : i)]);
                                      }
                                    }}
                                  >
                                    <Edit2 size={16} />
                                  </button>
                                )}
                            </div>

                            <AnimatePresence>
                              {isLoggingLoad === pe.id && (
                                <motion.div 
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="overflow-hidden mt-4 pt-4 border-t border-gray-50 space-y-3"
                                >
                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-bold text-gray-400 uppercase">Carga (kg/lbs)</label>
                                      <input 
                                        placeholder="Ex: 50kg" 
                                        className="w-full border rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-black/5"
                                        value={newLog.load}
                                        onChange={e => setNewLog({...newLog, load: e.target.value})}
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-bold text-gray-400 uppercase">Data do Treino</label>
                                      <input 
                                        type="date"
                                        className="w-full border rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-black/5 cursor-pointer"
                                        value={newLog.date}
                                        onChange={e => setNewLog({...newLog, date: e.target.value})}
                                      />
                                    </div>
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase">Minhas Notas (Opcional)</label>
                                    <textarea 
                                      placeholder="Ex: Senti que poderia aumentar na próxima..." 
                                      className="w-full border rounded-xl px-3 py-2 text-sm bg-gray-50/20 h-20 focus:ring-2 focus:ring-black/5"
                                      value={newLog.notes}
                                      onChange={e => setNewLog({...newLog, notes: e.target.value})}
                                    />
                                  </div>
                                  <div className="flex gap-2">
                                    <button 
                                      onClick={() => addLoadLog(pe.id)}
                                      className="flex-1 bg-green-600 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-2"
                                    >
                                      <Check size={18} /> Salvar Registro
                                    </button>
                                    <button 
                                      onClick={() => setIsLoggingLoad(null)}
                                      className="bg-gray-100 text-gray-500 font-bold px-4 py-2 rounded-xl"
                                    >Cancelar</button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                      
                      {role === 'teacher' && (
                        <button 
                          onClick={() => setIsAddingExerciseToProgram(program.id)}
                          className="w-full border-2 border-dashed border-gray-200 p-4 rounded-2xl text-gray-400 hover:text-black hover:border-black transition-all flex items-center justify-center gap-2"
                        >
                          <Plus size={18} /> Incluir Exercício no {program.name}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {programs.length === 0 && (
              <div className="p-20 text-center text-gray-400 border-2 border-dashed rounded-3xl">
                {role === 'teacher' ? 'Crie o primeiro treino (A, B, C...) para este aluno.' : 'Seu professor ainda não enviou seus treinos.'}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-6">
          <h3 className="text-lg font-medium">Histórico de Performance Semanal</h3>
          <div className="space-y-4">
            {loadLogs.filter(l => currentProgramExercises.some(pe => pe.id === l.programExerciseId))
              .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .map(log => {
                const pe = programExercises.find(x => x.id === log.programExerciseId);
                const ex = exercises.find(x => x.id === pe?.exerciseId);
                const date = new Date(log.date);
                return (
                  <div key={log.id} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-start gap-4">
                    <div className="shrink-0 w-14 text-center py-2 bg-gray-50 rounded-2xl">
                       <div className="text-xl font-bold leading-none text-gray-900">{format(date, 'dd')}</div>
                       <div className="text-[10px] uppercase font-bold text-gray-400">{format(date, 'MMM', { locale: ptBR })}</div>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-bold text-gray-900">{ex?.name}</div>
                          <div className="text-[10px] text-gray-400 uppercase tracking-widest">{format(date, "EEEE, HH:mm", { locale: ptBR })}</div>
                        </div>
                        <div className="bg-orange-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md shadow-orange-600/20">
                          {log.load}
                        </div>
                      </div>
                      {log.studentNotes && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-2xl text-sm text-gray-600 italic">
                          "{log.studentNotes}"
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            {loadLogs.length === 0 && (
               <div className="p-20 text-center text-gray-400 bg-white rounded-3xl border border-dashed">Sem registros de carga ainda. Comece a treinar hoje!</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'weight' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Controle de Peso</h3>
            <button 
              onClick={() => setIsLoggingWeight(true)}
              className="bg-black text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
            >
              <Plus size={16} /> Novo Registro
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm col-span-1 md:col-span-2">
              <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">Gráfico de Evolução</h4>
              <div className="h-64 w-full">
                {student.weightHistory && student.weightHistory.length > 1 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={student.weightHistory.map(w => ({ ...w, date: format(new Date(w.date), 'dd/MM') }))}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
                      <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ fontWeight: 'bold', color: '#EA580C' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="weight" 
                        stroke="#EA580C" 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: '#EA580C', strokeWidth: 2, stroke: '#fff' }} 
                        activeDot={{ r: 6 }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-400 italic text-sm text-center">
                    Registre pelo menos dois pesos para visualizar a curva de evolução.
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
               <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest px-2">Últimos Registros</h4>
               <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                 {(student.weightHistory || []).slice().reverse().map(log => (
                    <div key={log.id} className="bg-white p-4 rounded-2xl border border-gray-100 flex justify-between items-center">
                      <div>
                        <div className="font-bold text-gray-900">{log.weight} kg</div>
                        <div className="text-[10px] text-gray-400">{format(new Date(log.date), 'dd/MM/yyyy')}</div>
                      </div>
                      <Scale size={16} className="text-gray-200" />
                    </div>
                 ))}
                 {(!student.weightHistory || student.weightHistory.length === 0) && (
                   <div className="p-8 text-center text-gray-400 text-sm italic">Nenhum registro ainda.</div>
                 )}
               </div>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {isEditingStudent && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm px-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                <h3 className="text-2xl font-bold">Editar Perfil</h3>
                <button onClick={() => setIsEditingStudent(false)} className="text-gray-400 hover:text-black p-2"><X size={28} /></button>
              </div>
              <form onSubmit={handleUpdateStudent} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Nome</label>
                  <input 
                    className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-lg font-medium outline-none" 
                    value={editingStudentData.name || ''}
                    onChange={e => setEditingStudentData({...editingStudentData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Objetivo</label>
                  <input 
                    className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-lg font-medium outline-none" 
                    value={editingStudentData.goal || ''}
                    onChange={e => setEditingStudentData({...editingStudentData, goal: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Foto URL</label>
                  <input 
                    className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-lg font-medium outline-none" 
                    value={editingStudentData.photoUrl || ''}
                    onChange={e => setEditingStudentData({...editingStudentData, photoUrl: e.target.value})}
                  />
                </div>
                {role === 'teacher' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Início do Treino</label>
                        <input 
                          type="date"
                          className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-sm font-medium outline-none" 
                          value={editingStudentData.trainingStartDate || ''}
                          onChange={e => setEditingStudentData({...editingStudentData, trainingStartDate: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Troca do Treino</label>
                        <input 
                          type="date"
                          className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-sm font-medium outline-none" 
                          value={editingStudentData.trainingChangeDate || ''}
                          onChange={e => setEditingStudentData({...editingStudentData, trainingChangeDate: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Senha de Acesso</label>
                      <input 
                        type="text"
                        className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-lg font-medium outline-none" 
                        value={editingStudentData.password || ''}
                        onChange={e => setEditingStudentData({...editingStudentData, password: e.target.value})}
                      />
                    </div>
                  </>
                )}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-widest pl-1">Notas Internas</label>
                  <textarea 
                    className="w-full bg-gray-100/50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-lg font-medium outline-none h-32 resize-none" 
                    value={editingStudentData.notes || ''}
                    onChange={e => setEditingStudentData({...editingStudentData, notes: e.target.value})}
                  />
                </div>
                <button type="submit" className="w-full bg-black text-white py-5 rounded-3xl font-bold text-lg shadow-xl shadow-black/20">Salvar Alterações</button>
              </form>
            </motion.div>
          </div>
        )}

        {isLoggingWeight && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm px-6">
            <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.9 }}
               className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold">Registrar Peso</h3>
                <button onClick={() => setIsLoggingWeight(false)}><X size={28} className="text-gray-400" /></button>
              </div>
              <form onSubmit={handleAddWeightLog} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Peso Atual (kg)</label>
                  <input 
                    required
                    type="number"
                    step="0.1"
                    placeholder="Ex: 82.5"
                    autoFocus
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all text-2xl font-bold outline-none" 
                    value={newWeight.weight}
                    onChange={e => setNewWeight({...newWeight, weight: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Data</label>
                  <input 
                    type="date"
                    className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-6 py-4 focus:bg-white focus:border-black transition-all outline-none" 
                    value={newWeight.date}
                    onChange={e => setNewWeight({...newWeight, date: e.target.value})}
                  />
                </div>
                <button type="submit" className="w-full bg-orange-600 text-white py-5 rounded-3xl font-bold text-lg shadow-xl shadow-orange-600/20 active:scale-95 transition-all">
                  Confirmar Registro
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {isAddingProgram && (
          <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 bg-black/60 backdrop-blur-sm px-6">
            <motion.div 
               initial={{ y: '100%' }}
               animate={{ y: 0 }}
               exit={{ y: '100%' }}
               className="bg-white w-full max-w-md rounded-t-[2.5rem] md:rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
                <h3 className="text-xl font-bold">Identificar Novo Treino</h3>
                <button onClick={() => setIsAddingProgram(false)} className="text-gray-400 hover:text-black p-2"><X size={24} /></button>
              </div>
              <form onSubmit={addProgram} className="p-8">
                <div className="space-y-4">
                  <p className="text-sm text-gray-500">Exemplos: Treino A, Treino B - Pernas, Full Body, etc.</p>
                  <input 
                    autoFocus
                    required 
                    placeholder="Nome do Treino" 
                    className="w-full border-2 border-gray-100 rounded-2xl px-6 py-4 focus:border-black transition-all text-xl font-medium outline-none" 
                    value={newProgramName}
                    onChange={e => setNewProgramName(e.target.value)}
                  />
                </div>
                <button type="submit" className="w-full bg-black text-white py-5 rounded-[1.5rem] font-bold mt-8 shadow-2xl shadow-black/30 hover:scale-[1.02] active:scale-[0.98] transition-all">
                  Criar Agora
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAddingExerciseToProgram && (
           <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm px-6">
             <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.9 }}
               className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden"
             >
               <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
                 <h3 className="text-xl font-bold">Escolher Exercício</h3>
                 <button onClick={() => setIsAddingExerciseToProgram(null)} className="text-gray-400 hover:text-black p-2"><X size={24} /></button>
               </div>
               <div className="p-4 max-h-[60vh] overflow-y-auto space-y-2">
                 {exercises.map(ex => (
                    <button 
                      key={ex.id}
                      onClick={() => addExToProgram(isAddingExerciseToProgram, ex.id)}
                      className="w-full text-left p-4 rounded-2xl hover:bg-gray-50 flex justify-between items-center group transition-all"
                    >
                      <div>
                        <div className="font-bold text-gray-900">{ex.name}</div>
                        <div className="text-xs text-gray-400 uppercase tracking-widest font-bold">{ex.muscleGroup}</div>
                      </div>
                      <div className="w-8 h-8 rounded-full border border-gray-100 flex items-center justify-center group-hover:bg-black group-hover:text-white transition-all">
                        <Plus size={16} />
                      </div>
                    </button>
                 ))}
                 {exercises.length === 0 && (
                   <div className="p-12 text-center text-gray-400">
                     Sua biblioteca está vazia. <br/> 
                     <Link to="/exercises" onClick={() => setIsAddingExerciseToProgram(null)} className="text-orange-600 font-bold underline">Cadastre exercícios primeiro</Link>
                   </div>
                 )}
               </div>
             </motion.div>
           </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const NavItem = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) => (
  <Link 
    to={to} 
    className={cn(
      "flex flex-col md:flex-row items-center gap-1 md:gap-3 px-3 md:px-5 py-3 rounded-2xl transition-all",
      active ? "bg-black text-white shadow-lg shadow-black/20" : "text-gray-500 hover:bg-gray-100 hover:text-black"
    )}
  >
    <Icon size={20} />
    <span className="text-[10px] md:text-sm font-medium uppercase tracking-tight md:tracking-normal md:capitalize">
      {label}
    </span>
  </Link>
);

// --- Layout Updates ---

const AppLayout = ({ children, role, onLogout }: { children: React.ReactNode, role: UserRole, onLogout: () => void }) => {
  const location = useLocation();
  
  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-900 font-sans selection:bg-orange-100 selection:text-orange-900">
      {/* Global Banner */}
      <div className="bg-orange-600 text-white h-40 flex items-center justify-center px-4 text-center shadow-md sticky top-0 z-50 overflow-hidden">
        <img src="/banner.png" alt="" className="absolute inset-0 w-full h-full object-cover opacity-100" onError={(e) => (e.currentTarget.style.display = 'none')} />
      </div>

      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-72 h-[calc(100vh-160px)] fixed left-0 top-40 border-r border-gray-100 bg-white p-8 z-40">
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-50 p-1 overflow-hidden relative">
             <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
          </div>
          <div>
            <span className="font-bold tracking-tight text-xl leading-tight">Vitor &<br/><span className="text-orange-600">Larissa</span></span>
          </div>
        </div>
        
        <nav className="space-y-2 flex-1">
          {role === 'teacher' ? (
            <>
              <NavItem to="/" icon={LayoutDashboard} label="Dashboard" active={location.pathname === '/'} />
              <NavItem to="/students" icon={Users} label="Meus Alunos" active={location.pathname.startsWith('/students')} />
              <NavItem to="/exercises" icon={Dumbbell} label="Exercícios" active={location.pathname === '/exercises'} />
            </>
          ) : (
            <>
              <NavItem to="/" icon={Dumbbell} label="Meus Treinos" active={true} />
            </>
          )}
        </nav>
        
        <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100 space-y-4">
          <button 
             onClick={onLogout}
             className="w-full text-xs font-bold text-gray-400 hover:text-red-500 uppercase flex items-center gap-2 transition-colors"
          >
            <X size={14} /> Sair do Perfil
          </button>
          <p className="text-[10px] text-gray-400 leading-relaxed font-medium italic">
            {role === 'teacher' ? 'Perfil: Professor' : 'Perfil: Aluno'}
          </p>
        </div>
      </aside>

      {/* Top Navbar - Mobile */}
      <header className="lg:hidden h-20 bg-white border-b border-gray-100 flex items-center justify-between px-6 sticky top-40 z-30">
         <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-gray-50 p-1 overflow-hidden relative">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
            </div>
            <span className="font-bold tracking-tight text-lg">Vitor & Larissa <span className="font-light">Fitness</span></span>
         </div>
         <button onClick={onLogout} className="text-xs font-bold p-2 text-gray-400">SAIR</button>
      </header>

      {/* Main Content */}
      <main className={cn("p-6 md:p-12 max-w-7xl mx-auto", role === 'teacher' ? "lg:ml-72" : "lg:ml-72")}>
        {children}
      </main>

      {/* Mobile Nav Bar */}
      {role === 'teacher' && (
        <nav className="lg:hidden fixed bottom-6 left-6 right-6 h-18 bg-black/90 backdrop-blur-xl border border-white/10 rounded-[2.5rem] flex items-center justify-around px-4 shadow-2xl z-50">
          <NavItem to="/" icon={LayoutDashboard} label="Início" active={location.pathname === '/'} />
          <NavItem to="/students" icon={Users} label="Alunos" active={location.pathname.startsWith('/students')} />
          <NavItem to="/exercises" icon={Dumbbell} label="Treinos" active={location.pathname === '/exercises'} />
        </nav>
      )}
    </div>
  );
};
