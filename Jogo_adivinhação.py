import random

DIFICULDADES = {
    "1": {"nome": "Fácil",   "max": 50,  "tentativas": 10},
    "2": {"nome": "Médio",   "max": 100, "tentativas": 7},
    "3": {"nome": "Difícil", "max": 150, "tentativas": 5},
}


def escolher_dificuldade():
    print("Escolha a dificuldade:")
    for chave, d in DIFICULDADES.items():
        print(f"  {chave} - {d['nome']} (1 a {d['max']}, {d['tentativas']} tentativas)")

    while True:
        opcao = input("Opção: ").strip()
        if opcao in DIFICULDADES:
            return DIFICULDADES[opcao]
        print("Opção inválida. Digite 1, 2 ou 3.")


def ler_chute(maximo):
    while True:
        entrada = input("Seu chute: ").strip()
        if not entrada.isdigit():
            print("Digite apenas números inteiros.")
            continue
        chute = int(entrada)
        if not 1 <= chute <= maximo:
            print(f"O número deve estar entre 1 e {maximo}.")
            continue
        return chute


def jogar():
    dificuldade = escolher_dificuldade()
    maximo = dificuldade["max"]
    tentativas = dificuldade["tentativas"]
    segredo = random.randint(1, maximo)

    print(f"\nPensei em um número entre 1 e {maximo}. Você tem {tentativas} tentativas!\n")

    for restantes in range(tentativas, 0, -1):
        print(f"Tentativas restantes: {restantes}")
        chute = ler_chute(maximo)

        if chute == segredo:
            usadas = tentativas - restantes + 1
            print(f"\n🎉 Acertou! O número era {segredo}. Você usou {usadas} tentativa(s).")
            return
        elif chute < segredo:
            print("⬆️  Muito baixo! O número é MAIOR.\n")
        else:
            print("⬇️  Muito alto! O número é MENOR.\n")

    print(f"💀 Acabaram as tentativas! O número era {segredo}.")


def main():
    print("=== JOGO DE ADIVINHAÇÃO ===\n")
    while True:
        jogar()
        de_novo = input("\nJogar novamente? (s/n): ").strip().lower()
        if de_novo != "s":
            print("Até a próxima!")
            break
        print()


if __name__ == "__main__":
    main()