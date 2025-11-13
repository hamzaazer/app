import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Student, Year, Section, Group, WeightSettings, AttendanceRecord, Module, ModuleWeights, User, Agent, AgentPermissions } from '../types';

interface Store {
  // Authentication
  currentUser: User | null;
  isAuthenticated: boolean;
  users: User[];
  agents: Agent[];
  
  // Auth actions
  login: (email: string, password: string) => boolean;
  logout: () => void;
  register: (user: Omit<User, 'id' | 'createdAt'>) => boolean;
  
  // Agent management
  addAgent: (agent: Omit<Agent, 'id' | 'createdAt'>) => void;
  updateAgent: (agentId: string, updates: Partial<Agent>) => void;
  deleteAgent: (agentId: string) => void;
  updateAgentPermissions: (agentId: string, permissions: AgentPermissions) => void;
  
  // Existing store
  years: Year[];
  sections: Section[];
  groups: Group[];
  students: Student[];
  addYear: (year: Year) => void;
  addSection: (section: Section) => void;
  addGroup: (group: Group) => void;
  addStudent: (student: Student) => void;
  updateYearWeights: (yearId: string, weights: WeightSettings) => void;
  updateStudentAttendance: (studentId: string, record: AttendanceRecord) => void;
  addModule: (yearId: string, module: Module) => void;
  updateModuleWeights: (yearId: string, moduleId: string, weights: ModuleWeights) => void;
}

const DEFAULT_WEIGHTS: WeightSettings = {
  attendance: 20,
  assignments: 30,
  exams: 50,
};

const DEFAULT_MODULE_WEIGHTS: ModuleWeights = {
  assignments: 40,
  exams: 60,
};

const DEFAULT_AGENT_PERMISSIONS: AgentPermissions = {
  canManageStudents: true,
  canManageAttendance: true,
  canManageGrades: true,
  canViewReports: true,
  canManageNotes: true,
};

// Create default admin user
const DEFAULT_ADMIN: User = {
  id: 'admin-1',
  email: 'admin@edumanager.com',
  password: 'admin123',
  name: 'System Administrator',
  role: 'admin',
  createdAt: new Date().toISOString(),
  isActive: true,
};

export const useStore = create<Store>()(
  persist(
    (set) => ({
      // Auth state
      currentUser: null,
      isAuthenticated: false,
      users: [DEFAULT_ADMIN],
      agents: [],
      
      // Auth actions
      login: (email, password) => {
        let success = false;
        set((state) => {
          const user = state.users.find(
            (u) => u.email === email && u.password === password && u.isActive
          );
          if (user) {
            success = true;
            return {
              currentUser: { ...user, lastLogin: new Date().toISOString() },
              isAuthenticated: true,
            };
          }
          return state;
        });
        return success;
      },
      
      logout: () => set({ currentUser: null, isAuthenticated: false }),
      
      register: (userData) => {
        let success = false;
        set((state) => {
          if (state.users.some((u) => u.email === userData.email)) {
            return state;
          }
          const newUser: User = {
            ...userData,
            id: `user-${Date.now()}`,
            createdAt: new Date().toISOString(),
          };
          success = true;
          return { users: [...state.users, newUser] };
        });
        return success;
      },
      
      // Agent management
      addAgent: (agentData) =>
        set((state) => {
          const newAgent: Agent = {
            ...agentData,
            id: `agent-${Date.now()}`,
            createdAt: new Date().toISOString(),
            permissions: agentData.permissions || DEFAULT_AGENT_PERMISSIONS,
          };
          return {
            agents: [...state.agents, newAgent],
            users: [...state.users, newAgent],
          };
        }),
      
      updateAgent: (agentId, updates) =>
        set((state) => ({
          agents: state.agents.map((agent) =>
            agent.id === agentId ? { ...agent, ...updates } : agent
          ),
          users: state.users.map((user) =>
            user.id === agentId ? { ...user, ...updates } : user
          ),
        })),
      
      deleteAgent: (agentId) =>
        set((state) => ({
          agents: state.agents.filter((agent) => agent.id !== agentId),
          users: state.users.map((user) =>
            user.id === agentId ? { ...user, isActive: false } : user
          ),
        })),
      
      updateAgentPermissions: (agentId, permissions) =>
        set((state) => ({
          agents: state.agents.map((agent) =>
            agent.id === agentId ? { ...agent, permissions } : agent
          ),
        })),
      
      // Existing store
      years: [],
      sections: [],
      groups: [],
      students: [],
  addYear: (year) => set((state) => ({ 
    years: [...state.years, { ...year, weights: DEFAULT_WEIGHTS, modules: [] }] 
  })),
  addSection: (section) => set((state) => ({ sections: [...state.sections, section] })),
  addGroup: (group) => set((state) => ({ groups: [...state.groups, group] })),
  addStudent: (student) => set((state) => ({ students: [...state.students, student] })),
  updateYearWeights: (yearId, weights) => set((state) => ({
    years: state.years.map((year) =>
      year.id === yearId ? { ...year, weights } : year
    ),
  })),
  updateStudentAttendance: (studentId, record) =>
    set((state) => ({
      students: state.students.map((student) =>
        student.id === studentId
          ? {
              ...student,
              attendance: [
                ...student.attendance.filter((r) => r.date !== record.date),
                record,
              ],
            }
          : student
      ),
    })),
  addModule: (yearId, module) =>
    set((state) => ({
      years: state.years.map((year) =>
        year.id === yearId
          ? {
              ...year,
              modules: [
                ...year.modules,
                {
                  ...module,
                  weights: DEFAULT_MODULE_WEIGHTS,
                  components: [{ type: 'Course', hours: 2 }],
                },
              ],
            }
          : year
      ),
    })),
  updateModuleWeights: (yearId, moduleId, weights) =>
    set((state) => ({
      years: state.years.map((year) =>
        year.id === yearId
          ? {
              ...year,
              modules: year.modules.map((module) =>
                module.id === moduleId ? { ...module, weights } : module
              ),
            }
          : year
      ),
    })),
    }),
    {
      name: 'edumanager-storage',
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
        users: state.users,
        agents: state.agents,
        years: state.years,
        sections: state.sections,
        groups: state.groups,
        students: state.students,
      }),
    }
  )
);