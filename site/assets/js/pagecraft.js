
const pagecraftDialog = document.createElement('dialog');
pagecraftDialog.className='pagecraft-demo-dialog';
const pagecraftClose=document.createElement('button');pagecraftClose.type='button';pagecraftClose.className='pagecraft-demo-close';
const pagecraftFrame=document.createElement('iframe');pagecraftFrame.title='Pagecraft — Publishing Studio';pagecraftFrame.setAttribute('sandbox','allow-scripts allow-downloads');
pagecraftDialog.append(pagecraftClose,pagecraftFrame);document.body.append(pagecraftDialog);
pagecraftClose.addEventListener('click',()=>pagecraftDialog.close());
function openPagecraft(project){
 pagecraftClose.textContent='× '+localized(project.closeLabel);
 if (!pagecraftFrame.getAttribute('src')) { pagecraftFrame.src = 'demos/pagecraft/index.html'; }
 pagecraftDialog.showModal();pagecraftClose.focus();
}
