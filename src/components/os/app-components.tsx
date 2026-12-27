"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { AppLoading } from "./AppFrame";

/** Props every app may receive from its window (`win.props`). */
export interface AppProps {
  slug?: string;
  tab?: string;
  tag?: string;
}

/**
 * Apps are lazily loaded so each window only pulls its code chunk when opened.
 */
export const APP_COMPONENTS: Record<string, ComponentType<AppProps>> = {
  welcome: dynamic(() => import("@/components/apps/WelcomeApp").then((m) => m.WelcomeApp), {
    loading: () => <AppLoading name="WELCOME.exe" />,
  }),
  about: dynamic(() => import("@/components/apps/AboutApp").then((m) => m.AboutApp), {
    loading: () => <AppLoading name="ABOUT.exe" />,
  }),
  projects: dynamic(() => import("@/components/apps/ProjectsApp").then((m) => m.ProjectsApp), {
    loading: () => <AppLoading name="PROJECTS.exe" />,
  }),
  project: dynamic(() => import("@/components/apps/ProjectWindow").then((m) => m.ProjectWindow), {
    loading: () => <AppLoading name="Project" />,
  }),
  skills: dynamic(() => import("@/components/apps/SkillsApp").then((m) => m.SkillsApp), {
    loading: () => <AppLoading name="SKILLS.exe" />,
  }),
  journey: dynamic(() => import("@/components/apps/JourneyApp").then((m) => m.JourneyApp), {
    loading: () => <AppLoading name="JOURNEY.exe" />,
  }),
  github: dynamic(() => import("@/components/apps/GitHubApp").then((m) => m.GitHubApp), {
    loading: () => <AppLoading name="GITHUB.exe" />,
  }),
  resume: dynamic(() => import("@/components/apps/ResumeApp").then((m) => m.ResumeApp), {
    loading: () => <AppLoading name="RESUME.exe" />,
  }),
  contact: dynamic(() => import("@/components/apps/ContactApp").then((m) => m.ContactApp), {
    loading: () => <AppLoading name="CONTACT.exe" />,
  }),
  terminal: dynamic(() => import("@/components/apps/TerminalApp").then((m) => m.TerminalApp), {
    loading: () => <AppLoading name="TERMINAL.exe" />,
  }),
  sysinfo: dynamic(() => import("@/components/apps/SystemInfoApp").then((m) => m.SystemInfoApp), {
    loading: () => <AppLoading name="SYSTEM_INFO.exe" />,
  }),
  settings: dynamic(() => import("@/components/apps/SettingsApp").then((m) => m.SettingsApp), {
    loading: () => <AppLoading name="SETTINGS.exe" />,
  }),
  files: dynamic(() => import("@/components/apps/FilesApp").then((m) => m.FilesApp), {
    loading: () => <AppLoading name="FILE.exe" />,
  }),
  notes: dynamic(() => import("@/components/apps/NotesApp").then((m) => m.NotesApp), {
    loading: () => <AppLoading name="NOTES.exe" />,
  }),
  calculator: dynamic(() => import("@/components/apps/CalculatorApp").then((m) => m.CalculatorApp), {
    loading: () => <AppLoading name="CALCULATOR.exe" />,
  }),
  calendar: dynamic(() => import("@/components/apps/CalendarApp").then((m) => m.CalendarApp), {
    loading: () => <AppLoading name="CALENDAR.exe" />,
  }),
  taskmgr: dynamic(() => import("@/components/apps/TaskManagerApp").then((m) => m.TaskManagerApp), {
    loading: () => <AppLoading name="TASKMGR.exe" />,
  }),
  games: dynamic(() => import("@/components/games/GamesCenterApp").then((m) => m.GamesCenterApp), {
    loading: () => <AppLoading name="GAMES.exe" />,
  }),
  solitaire: dynamic(() => import("@/components/games/SolitaireApp").then((m) => m.SolitaireApp), {
    loading: () => <AppLoading name="SOLITAIRE.exe" />,
  }),
  minesweeper: dynamic(() => import("@/components/games/MinesweeperApp").then((m) => m.MinesweeperApp), {
    loading: () => <AppLoading name="MINESWEEPER.exe" />,
  }),
  chess: dynamic(() => import("@/components/games/ChessApp").then((m) => m.ChessApp), {
    loading: () => <AppLoading name="CHESS.exe" />,
  }),
  tictactoe: dynamic(() => import("@/components/games/TicTacToeApp").then((m) => m.TicTacToeApp), {
    loading: () => <AppLoading name="TICTACTOE.exe" />,
  }),
  game2048: dynamic(() => import("@/components/games/Game2048App").then((m) => m.Game2048App), {
    loading: () => <AppLoading name="2048.exe" />,
  }),
  stack: dynamic(() => import("@/components/apps/StackApp").then((m) => m.StackApp), {
    loading: () => <AppLoading name="STACK.exe" />,
  }),
  howibuild: dynamic(() => import("@/components/apps/HowIBuildApp").then((m) => m.HowIBuildApp), {
    loading: () => <AppLoading name="HOW_I_BUILD.exe" />,
  }),
  recycle: dynamic(() => import("@/components/apps/RecycleApp").then((m) => m.RecycleApp), {
    loading: () => <AppLoading name="Recycle Bin" />,
  }),
  hidden: dynamic(() => import("@/components/apps/HiddenApp").then((m) => m.HiddenApp), {
    loading: () => <AppLoading name="ADWAITH_CORE.exe" />,
  }),
  snake: dynamic(() => import("@/components/apps/SnakeApp").then((m) => m.SnakeApp), {
    loading: () => <AppLoading name="CHIP_SNAKE.exe" />,
  }),
};
