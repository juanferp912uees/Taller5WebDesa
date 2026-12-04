import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { Galeria } from './pages/galeria/galeria';
import { Login } from './pages/login/login';
import { NuevaFoto } from './pages/nueva-foto/nueva-foto';

export const routes: Routes = [
  { path: '', component: Galeria },
  { path: 'login', component: Login },
  { path: 'fotos/nueva', component: NuevaFoto, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
