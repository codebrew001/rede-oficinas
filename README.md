# Rede de Oficinas

Aplicação estática em português para divulgar oficinas comunitárias e receber manifestações de interesse de voluntários. Foi feita com HTML, CSS e JavaScript puro e pode ser publicada diretamente no GitHub Pages, sem etapa de compilação.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie estes arquivos para a raiz do repositório.
2. No repositório, acesse **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**, escolha a branch principal e a pasta **/(root)**, depois salve.
4. Quando o Pages concluir a publicação, abra o endereço mostrado na mesma página de configurações.

## Armazenamento

O GitHub Pages serve arquivos estáticos e não oferece um servidor para compartilhar publicações ou inscrições entre visitantes. Esta versão guarda as oficinas criadas e as inscrições no `localStorage` do navegador atual. Os dados não são enviados para a associação, para outros visitantes ou para uma base de dados remota. As oficinas iniciais são exemplos locais e desaparecem se os dados do site forem apagados no navegador.

Para uso real por várias pessoas, conecte a interface a um serviço de dados com gravação e leitura compartilhadas, como Supabase ou Firebase, e configure regras de acesso adequadas.

## Personalizar

- Edite os exemplos iniciais em `app.js`.
- Ajuste cores, tipografia e layout em `styles.css`.
- Os arquivos não usam caminhos absolutos, então a página também funciona em um endereço de projeto do GitHub Pages.
