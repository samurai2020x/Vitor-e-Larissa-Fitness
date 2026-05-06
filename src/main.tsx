import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { storage } from './lib/utils';

// Initialize sample data if empty or outdated
const existingExercises = storage.get('exercises');
if (existingExercises.length < 10) {
  const sampleExercises = [
    // Peitoral (Supinos)
    { id: '1', name: 'Supino Reto (Barra)', muscleGroup: 'Peitoral', description: 'Exercício básico de empuxo para o peitoral.' },
    { id: '2', name: 'Supino Inclinado (Barra)', muscleGroup: 'Peitoral', description: 'Foco na porção superior do peitoral.' },
    { id: '3', name: 'Supino Declinado (Barra)', muscleGroup: 'Peitoral', description: 'Foco na porção inferior do peitoral.' },
    { id: '4', name: 'Supino Reto (Halteres)', muscleGroup: 'Peitoral', description: 'Maior amplitude de movimento para o peito.' },
    { id: '5', name: 'Supino Inclinado (Halteres)', muscleGroup: 'Peitoral', description: 'Desenvolvimento superior com halteres.' },
    { id: '6', name: 'Supino Máquina', muscleGroup: 'Peitoral', description: 'Movimento guiado para segurança e isolamento.' },
    { id: '7', name: 'Crucifixo Reto', muscleGroup: 'Peitoral', description: 'Isolamento para expansão torácica.' },

    // Pernas (Agachamentos e outros)
    { id: '8', name: 'Agachamento Livre', muscleGroup: 'Pernas', description: 'Rei dos exercícios de perna, foco global.' },
    { id: '9', name: 'Agachamento Hack', muscleGroup: 'Pernas', description: 'Foco em quadríceps com estabilidade.' },
    { id: '10', name: 'Agachamento Smith', muscleGroup: 'Pernas', description: 'Agachamento em trilho guiado.' },
    { id: '11', name: 'Agachamento Búlgaro', muscleGroup: 'Pernas', description: 'Unilateral, excelente para glúteos e quadríceps.' },
    { id: '12', name: 'Agachamento Frontal', muscleGroup: 'Pernas', description: 'Maior recrutamento de quadríceps e core.' },
    { id: '13', name: 'Agachamento Sumô', muscleGroup: 'Pernas', description: 'Foco em adutores e glúteos.' },
    { id: '14', name: 'Leg Press 45º', muscleGroup: 'Pernas', description: 'Prensa de pernas com alta carga.' },
    { id: '15', name: 'Cadeira Extensora', muscleGroup: 'Pernas', description: 'Isolamento de quadríceps.' },
    { id: '16', name: 'Mesa Flexora', muscleGroup: 'Pernas', description: 'Isolamento de posteriores de coxa.' },
    { id: '17', name: 'Cadeira Flexora', muscleGroup: 'Pernas', description: 'Posteriores de coxa em posição sentada.' },
    { id: '18', name: 'Stiff (Barra/Halter)', muscleGroup: 'Pernas', description: 'Foco em cadeia posterior e glúteos.' },
    { id: '19', name: 'Afundo / Passada', muscleGroup: 'Pernas', description: 'Exercício dinâmico para pernas e glúteos.' },

    // Costas (Puxadas)
    { id: '20', name: 'Puxada Frontal Aberta', muscleGroup: 'Costas', description: 'Foco na largura das costas (Lats).' },
    { id: '21', name: 'Puxada Triângulo (Fechada)', muscleGroup: 'Costas', description: 'Maior alongamento e foco central.' },
    { id: '22', name: 'Puxada Supinada', muscleGroup: 'Costas', description: 'Foco em Lats com auxílio do bíceps.' },
    { id: '23', name: 'Puxada Articulada', muscleGroup: 'Costas', description: 'Movimento natural convergente.' },
    { id: '24', name: 'Puxada Unilateral', muscleGroup: 'Costas', description: 'Correção de assimetrias e foco.' },
    { id: '25', name: 'Remada Curvada', muscleGroup: 'Costas', description: 'Espessura das costas com barra.' },
    { id: '26', name: 'Remada Baixa', muscleGroup: 'Costas', description: 'Remada em polia para densidade central.' },

    // Braços - Bíceps (Roscas)
    { id: '27', name: 'Rosca Direta (Barra W)', muscleGroup: 'Bíceps', description: 'Básico para volume de bíceps.' },
    { id: '28', name: 'Rosca Alternada', muscleGroup: 'Bíceps', description: 'Trabalho unilateral com rotação.' },
    { id: '29', name: 'Rosca Martelo', muscleGroup: 'Bíceps', description: 'Foco em braquial e antebraço.' },
    { id: '30', name: 'Rosca Scott', muscleGroup: 'Bíceps', description: 'Isolamento total sem roubo.' },
    { id: '31', name: 'Rosca Concentrada', muscleGroup: 'Bíceps', description: 'Pico do bíceps e isolamento.' },
    { id: '32', name: 'Rosca 21', muscleGroup: 'Bíceps', description: 'Método de exaustão para pump máximo.' },
    { id: '33', name: 'Rosca Inversa', muscleGroup: 'Bíceps', description: 'Foco em braquiorradial e antebraço.' },

    // Braços - Tríceps
    { id: '34', name: 'Tríceps Pulley (Barra)', muscleGroup: 'Tríceps', description: 'Isolamento básico em polia.' },
    { id: '35', name: 'Tríceps Corda', muscleGroup: 'Tríceps', description: 'Maior contração no final do movimento.' },
    { id: '36', name: 'Tríceps Testa', muscleGroup: 'Tríceps', description: 'Foco na cabeça longa do tríceps.' },
    { id: '37', name: 'Tríceps Francês', muscleGroup: 'Tríceps', description: 'Trabalho em alongamento máximo.' },
    { id: '38', name: 'Tríceps Coice', muscleGroup: 'Tríceps', description: 'Isolamento terminal do tríceps.' },
    { id: '39', name: 'Mergulho (Paralelas)', muscleGroup: 'Tríceps', description: 'Composto potente para tríceps e peito.' },

    // Panturrilhas
    { id: '40', name: 'Panturrilha em Pé (Máquina)', muscleGroup: 'Panturrilha', description: 'Foco em gastrocnêmios.' },
    { id: '41', name: 'Panturrilha Sentado', muscleGroup: 'Panturrilha', description: 'Foco no músculo sóleo.' },
    { id: '42', name: 'Panturrilha no Leg Press', muscleGroup: 'Panturrilha', description: 'Foco em gastrocnêmios com estabilidade.' },

    // Ombros
    { id: '43', name: 'Desenvolvimento (Barra)', muscleGroup: 'Ombros', description: 'Básico para força e volume de ombros.' },
    { id: '44', name: 'Elevação Lateral', muscleGroup: 'Ombros', description: 'Foco na cabeça lateral, largura.' },
    { id: '45', name: 'Elevação Frontal', muscleGroup: 'Ombros', description: 'Foco na porção anterior.' },
    { id: '46', name: 'Crucifixo Inverso', muscleGroup: 'Ombros', description: 'Foco na porção posterior (deltoide posterior).' },
    { id: '47', name: 'Desenvolvimento Arnold', muscleGroup: 'Ombros', description: 'Rotação para trabalho completo.' }
  ];
  storage.save('exercises', sampleExercises);
}

if (storage.get('students').length === 0) {
  const sampleStudent = {
    id: 's1',
    name: 'João Silva',
    goal: 'Hipertrofia',
    photoUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=200&h=200',
    notes: 'Iniciante, focar em execução.',
    createdAt: new Date().toISOString()
  };
  storage.save('students', [sampleStudent]);

  const p1 = { id: 'p1', studentId: 's1', name: 'Treino A', active: true, createdAt: new Date().toISOString() };
  storage.save('programs', [p1]);

  const pe1 = { id: 'pe1', programId: 'p1', exerciseId: '1', sets: '3', reps: '10', restTime: '60s', teacherNotes: 'Manter escápulas aduzidas.', order: 0 };
  storage.save('program_exercises', [pe1]);
  
  const l1 = { id: 'l1', programExerciseId: 'pe1', load: '40kg', date: new Date().toISOString(), studentNotes: 'Senti leve.' };
  storage.save('load_logs', [l1]);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
