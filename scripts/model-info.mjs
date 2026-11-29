// Prints the current commit and ONNX file sizes of model repositories on the
// model host, and the license from each upstream model card, to pin label-model
// candidates. Usage: node scripts/model-info.mjs owner/repo[=upstream/repo] ...
const host = 'https://huggingface.co';
for (const arg of process.argv.slice(2)) {
  const [id, upstream = id] = arg.split('=');
  const info = await (await fetch(`${host}/api/models/${id}?blobs=true`)).json();
  const up = upstream === id ? info : await (await fetch(`${host}/api/models/${upstream}`)).json();
  const files = (info.siblings ?? [])
    .filter((f) => /\.onnx(_data)?$|tokenizer(_config)?\.json$|^config\.json$|generation_config\.json$/.test(f.rfilename))
    .map((f) => `${f.rfilename} ${f.size ?? '?'}`);
  console.log(JSON.stringify({ id, sha: info.sha, upstream, upstreamSha: up.sha, license: up.cardData?.license ?? up.tags?.find((t) => t.startsWith('license:')), files }, null, 1));
}
