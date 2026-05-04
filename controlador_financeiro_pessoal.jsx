import React, { useMemo, useState } from "react";
import { Plus, Trash2, Wallet, TrendingDown, TrendingUp, PieChart, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const categoriasPadrao = [
  "Alimentação",
  "Transporte",
  "Moradia",
  "Faculdade/Estudos",
  "Academia/Saúde",
  "Lazer",
  "Cartão de Crédito",
  "Investimentos",
  "Outros",
];

const hojeISO = () => new Date().toISOString().slice(0, 10);

function moeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function ControladorFinanceiro() {
  const [saldoInicial, setSaldoInicial] = useState(0);
  const [tipo, setTipo] = useState("Despesa");
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [categoria, setCategoria] = useState("Alimentação");
  const [data, setData] = useState(hojeISO());
  const [filtroCategoria, setFiltroCategoria] = useState("Todas");
  const [lancamentos, setLancamentos] = useState([]);

  function adicionarLancamento() {
    const valorNumerico = Number(String(valor).replace(",", "."));

    if (!descricao.trim()) {
      alert("Digite uma descrição para o lançamento.");
      return;
    }

    if (!valorNumerico || valorNumerico <= 0) {
      alert("Digite um valor válido maior que zero.");
      return;
    }

    const novoLancamento = {
      id: crypto.randomUUID(),
      tipo,
      descricao: descricao.trim(),
      valor: valorNumerico,
      categoria,
      data,
    };

    setLancamentos((atual) => [novoLancamento, ...atual]);
    setDescricao("");
    setValor("");
    setCategoria("Alimentação");
    setTipo("Despesa");
    setData(hojeISO());
  }

  function removerLancamento(id) {
    setLancamentos((atual) => atual.filter((item) => item.id !== id));
  }

  const dados = useMemo(() => {
    const receitas = lancamentos
      .filter((item) => item.tipo === "Receita")
      .reduce((soma, item) => soma + item.valor, 0);

    const despesas = lancamentos
      .filter((item) => item.tipo === "Despesa")
      .reduce((soma, item) => soma + item.valor, 0);

    const saldo = Number(saldoInicial || 0) + receitas - despesas;

    const porCategoria = categoriasPadrao.map((cat) => {
      const total = lancamentos
        .filter((item) => item.tipo === "Despesa" && item.categoria === cat)
        .reduce((soma, item) => soma + item.valor, 0);
      return { categoria: cat, total };
    }).filter((item) => item.total > 0);

    const maiorGasto = porCategoria.length
      ? porCategoria.reduce((maior, atual) => atual.total > maior.total ? atual : maior)
      : null;

    return { receitas, despesas, saldo, porCategoria, maiorGasto };
  }, [lancamentos, saldoInicial]);

  const lancamentosFiltrados = useMemo(() => {
    if (filtroCategoria === "Todas") return lancamentos;
    return lancamentos.filter((item) => item.categoria === filtroCategoria);
  }, [lancamentos, filtroCategoria]);

  function exportarCSV() {
    const cabecalho = ["Data", "Tipo", "Descrição", "Categoria", "Valor"];
    const linhas = lancamentos.map((item) => [
      item.data,
      item.tipo,
      item.descricao,
      item.categoria,
      item.valor.toFixed(2).replace(".", ","),
    ]);

    const csv = [cabecalho, ...linhas]
      .map((linha) => linha.map((campo) => `"${String(campo).replaceAll('"', '""')}"`).join(";"))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "controlador_financeiro.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-3 rounded-3xl bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Controlador Financeiro</h1>
            <p className="mt-1 text-slate-500">Lance seus gastos, escolha a categoria e acompanhe seu saldo.</p>
          </div>
          <Button onClick={exportarCSV} className="gap-2 rounded-2xl" disabled={lancamentos.length === 0}>
            <Download size={18} /> Exportar CSV
          </Button>
        </header>

        <section className="grid gap-4 md:grid-cols-4">
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Saldo atual</p>
                <Wallet size={22} />
              </div>
              <p className={`mt-3 text-2xl font-bold ${dados.saldo < 0 ? "text-red-600" : "text-emerald-700"}`}>{moeda(dados.saldo)}</p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Receitas</p>
                <TrendingUp size={22} />
              </div>
              <p className="mt-3 text-2xl font-bold text-emerald-700">{moeda(dados.receitas)}</p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Despesas</p>
                <TrendingDown size={22} />
              </div>
              <p className="mt-3 text-2xl font-bold text-red-600">{moeda(dados.despesas)}</p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Maior categoria</p>
                <PieChart size={22} />
              </div>
              <p className="mt-3 text-xl font-bold">{dados.maiorGasto ? dados.maiorGasto.categoria : "Sem gastos"}</p>
              <p className="text-sm text-slate-500">{dados.maiorGasto ? moeda(dados.maiorGasto.total) : ""}</p>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="space-y-4 p-6">
              <h2 className="text-xl font-semibold">Novo lançamento</h2>

              <div>
                <label className="text-sm font-medium">Saldo inicial</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 p-3 outline-none focus:border-slate-500"
                  type="number"
                  value={saldoInicial}
                  onChange={(e) => setSaldoInicial(e.target.value)}
                  placeholder="Ex: 1500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setTipo("Despesa")}
                  className={`rounded-2xl border p-3 font-medium ${tipo === "Despesa" ? "bg-red-600 text-white" : "bg-white"}`}
                >
                  Despesa
                </button>
                <button
                  onClick={() => setTipo("Receita")}
                  className={`rounded-2xl border p-3 font-medium ${tipo === "Receita" ? "bg-emerald-700 text-white" : "bg-white"}`}
                >
                  Receita
                </button>
              </div>

              <div>
                <label className="text-sm font-medium">Descrição</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 p-3 outline-none focus:border-slate-500"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Ex: almoço, gasolina, salário"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Valor</label>
                  <input
                    className="mt-1 w-full rounded-2xl border border-slate-200 p-3 outline-none focus:border-slate-500"
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                    placeholder="Ex: 45,90"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Data</label>
                  <input
                    className="mt-1 w-full rounded-2xl border border-slate-200 p-3 outline-none focus:border-slate-500"
                    type="date"
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Categoria</label>
                <select
                  className="mt-1 w-full rounded-2xl border border-slate-200 p-3 outline-none focus:border-slate-500"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                >
                  {categoriasPadrao.map((cat) => (
                    <option key={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <Button onClick={adicionarLancamento} className="w-full gap-2 rounded-2xl p-6 text-base">
                <Plus size={18} /> Adicionar lançamento
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="rounded-3xl shadow-sm">
              <CardContent className="p-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <h2 className="text-xl font-semibold">Gastos por categoria</h2>
                  <select
                    className="rounded-2xl border border-slate-200 p-3 outline-none focus:border-slate-500"
                    value={filtroCategoria}
                    onChange={(e) => setFiltroCategoria(e.target.value)}
                  >
                    <option>Todas</option>
                    {categoriasPadrao.map((cat) => (
                      <option key={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="mt-5 space-y-3">
                  {dados.porCategoria.length === 0 && (
                    <p className="rounded-2xl bg-slate-100 p-4 text-slate-500">Nenhuma despesa lançada ainda.</p>
                  )}

                  {dados.porCategoria.map((item) => {
                    const percentual = dados.despesas ? (item.total / dados.despesas) * 100 : 0;
                    return (
                      <div key={item.categoria}>
                        <div className="mb-1 flex justify-between text-sm">
                          <span className="font-medium">{item.categoria}</span>
                          <span>{moeda(item.total)} • {percentual.toFixed(1)}%</span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                          <div className="h-full rounded-full bg-slate-900" style={{ width: `${percentual}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-3xl shadow-sm">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold">Lançamentos</h2>
                <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-slate-600">
                      <tr>
                        <th className="p-3">Data</th>
                        <th className="p-3">Descrição</th>
                        <th className="p-3">Categoria</th>
                        <th className="p-3">Tipo</th>
                        <th className="p-3 text-right">Valor</th>
                        <th className="p-3 text-center">Ação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lancamentosFiltrados.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="p-6 text-center text-slate-500">Nenhum lançamento encontrado.</td>
                        </tr>
                      ) : (
                        lancamentosFiltrados.map((item) => (
                          <tr key={item.id} className="border-t border-slate-100">
                            <td className="p-3">{item.data}</td>
                            <td className="p-3 font-medium">{item.descricao}</td>
                            <td className="p-3">{item.categoria}</td>
                            <td className="p-3">
                              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.tipo === "Receita" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                                {item.tipo}
                              </span>
                            </td>
                            <td className={`p-3 text-right font-semibold ${item.tipo === "Receita" ? "text-emerald-700" : "text-red-600"}`}>
                              {item.tipo === "Receita" ? "+" : "-"}{moeda(item.valor)}
                            </td>
                            <td className="p-3 text-center">
                              <button
                                onClick={() => removerLancamento(item.id)}
                                className="rounded-xl p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 size={17} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
