<script>
	import '../app.css';
	
	let { children } = $props();
</script>

<div class="app">
	<nav>
		<div class="nav-container">
			<div class="logo">StateSpaceGraph</div>
			<ul>
				<li><a href="/">Home</a></li>
				<li><a href="/graph">Graph Visualization</a></li>
			</ul>
		</div>
	</nav>
	
	<main>
		{@render children()}
	</main>
</div>

<style>
	.app {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
	}
	
	nav {
		background-color: var(--surface);
		box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
	}
	
	.nav-container {
		display: flex;
		justify-content: space-between;
		align-items: center;
		max-width: 1200px;
		margin: 0 auto;
		padding: 1rem 2rem;
		width: 100%;
	}
	
	.logo {
		font-weight: 700;
		font-size: 1.2rem;
		background: linear-gradient(135deg, var(--primary), var(--secondary));
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
	}
	
	nav ul {
		display: flex;
		list-style: none;
		margin: 0;
		padding: 0;
		gap: 20px;
	}
	
	nav a {
		color: var(--text);
		font-weight: 500;
		transition: color 0.2s ease;
		text-decoration: none;
	}
	
	nav a:hover {
		color: var(--primary);
	}
	
	main {
		flex: 1;
		padding: 2rem;
		display: flex;
		justify-content: center;
	}
</style>
