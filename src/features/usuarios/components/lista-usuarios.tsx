"use client";

import { PageHeader } from "@/components/ui";
import type { User } from "@/lib/types";

type Props = {
  users: User[];
  search: string;
  onSearch: (value: string) => void;
  onNewUser: () => void;
  onEditUser: (user: User) => void;
  onToggleUser: (user: User) => void;
};

export function ListaUsuarios({ users, search, onSearch, onNewUser, onEditUser, onToggleUser }: Props) {
  const query = search.toLocaleLowerCase("pt-BR");
  const matchingUsers = users.filter((user) => `${user.name} ${user.email}`.toLocaleLowerCase("pt-BR").includes(query));

  return (
    <>
      <PageHeader
        eyebrow="ADMINISTRAÇÃO"
        title="Gerenciar usuários"
        subtitle="Cadastre funcionários e defina o perfil de acesso."
        action={<button className="button primary" onClick={onNewUser}>＋ Novo usuário</button>}
      />
      <div className="filter-row">
        <div className="search"><input placeholder="Buscar por nome ou e-mail" value={search} onChange={(event) => onSearch(event.target.value)} /></div>
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>NOME</th><th>E-MAIL</th><th>PERFIL</th><th>SITUAÇÃO</th><th>AÇÕES</th></tr></thead>
          <tbody>
            {matchingUsers.map((user) => (
              <tr key={user.id}>
                <td><strong>{user.name}</strong></td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td><span className={`badge ${user.active ? "" : "neutral"}`}>{user.active ? "Ativo" : "Inativo"}</span></td>
                <td>
                  <div className="row-actions">
                    <button className="tool-button" onClick={() => onEditUser(user)}>Editar</button>
                    <button className="tool-button red" onClick={() => onToggleUser(user)}>{user.active ? "Desativar" : "Ativar"}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
